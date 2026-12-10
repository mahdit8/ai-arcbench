import { deepEqual, equal, ok } from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { gemini, cliArgs } from '../../agents/gemini/adapter.ts';
import { parseGemini } from '../../benchmark/collectors/gemini.ts';
import { loadTask } from '../../benchmark/runner/task.ts';
import { workspace } from '../../benchmark/runner/workspace.ts';

test('Gemini telemetry maps the flat and nested stats shapes and the requested-model fallback', () => {
  const flat = parseGemini(JSON.stringify({
    response: 'done', stats: { prompt_tokens: 120, candidate_tokens: 34, cached_tokens: 10, model: 'gemini-2.5-pro' }
  }), 'gemini-2.5-pro');
  deepEqual(flat, {
    metrics: { inputTokens: 120, outputTokens: 34, cacheReadTokens: 10, cacheWriteTokens: null,
      costUsd: null, apiMs: null, turns: null, toolCalls: null, permissionModeObserved: null, permissionDenials: null },
    models: ['gemini-2.5-pro'], outcome: 'completed'
  });
  const nested = parseGemini(JSON.stringify({
    response: 'done', stats: { models: { 'gemini-2.5-pro': { tokens: { prompt: 5, candidates: 7, cached: 0, total: 12 } } } }
  }), 'gemini-2.5-pro');
  equal(nested.metrics.inputTokens, 5);
  equal(nested.metrics.outputTokens, 7);
  equal(nested.metrics.cacheReadTokens, 0);
  deepEqual(nested.models, ['gemini-2.5-pro']);
  equal(nested.outcome, 'completed');
  // An error object is an agent error; the model still falls back to the requested id.
  const failed = parseGemini(JSON.stringify({ error: { message: 'bad' } }), 'gemini-2.5-pro');
  equal(failed.outcome, 'agent_error');
  deepEqual(failed.models, ['gemini-2.5-pro']);
  equal(parseGemini('not json', 'gemini-2.5-pro').outcome, 'agent_error');
  equal(parseGemini('not json', 'gemini-2.5-pro').metrics.inputTokens, null);
  // cliArgs requests JSON output, auto-approval and passes the prompt as an argument.
  const args = cliArgs('gemini-2.5-pro', 'Fixture prompt');
  equal(args[args.indexOf('--output-format') + 1], 'json');
  equal(args[args.indexOf('--approval-mode') + 1], 'yolo');
  equal(args[args.indexOf('--model') + 1], 'gemini-2.5-pro');
  equal(args[args.indexOf('--prompt') + 1], 'Fixture prompt');
});

test('the gemini adapter runs non-interactively in a scoped workspace and captures its edit', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'arcbench-fake-gemini-'));
  const candidate = workspace(resolve('.'), loadTask(resolve('.'), 'T001'), 'layered');
  t.after(() => {
    candidate.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const executable = join(directory, 'fixture-gemini.cjs');
  writeFileSync(executable, [
    '#!/usr/bin/env node',
    'const { existsSync, writeFileSync } = require("node:fs");',
    'const args = process.argv.slice(2);',
    'if (args[0] === "--version") { console.log("0.6.1"); process.exit(0); }',
    'if (args[0] === "--help") { console.log("--output-format --approval-mode --model --prompt"); process.exit(0); }',
    'const model = args[args.indexOf("--model") + 1];',
    'const prompt = args[args.indexOf("--prompt") + 1];',
    'if (args[args.indexOf("--output-format") + 1] !== "json" || args[args.indexOf("--approval-mode") + 1] !== "yolo" ||',
    '    model !== "gemini-2.5-pro" || prompt !== "Fixture prompt" ||',
    '    !existsSync("architectures/layered/server.ts") || existsSync("architectures/clean") || existsSync("tests")) process.exit(12);',
    'writeFileSync("architectures/layered/gemini-fixture.ts", "export const fixture = true;");',
    'console.log(JSON.stringify({ response: "done", stats: { prompt_tokens: 80, candidate_tokens: 10, cached_tokens: 0, model } }));',
    ''
  ].join('\n'), { mode: 0o755 });
  const adapter = await gemini(executable).prepare();
  equal(adapter.version, '0.6.1');
  const result = await adapter.run({ model: 'gemini-2.5-pro', prompt: 'Fixture prompt', root: candidate.root,
    profile: 'layered', id: 'fixture', timeoutMs: 1000, signal: new AbortController().signal });
  equal(result.outcome, 'completed');
  deepEqual(result.models, ['gemini-2.5-pro']);
  equal(result.metrics.inputTokens, 80);
  equal(result.metrics.cacheReadTokens, 0);
  deepEqual(candidate.capture().paths, ['architectures/layered/gemini-fixture.ts']);
});
