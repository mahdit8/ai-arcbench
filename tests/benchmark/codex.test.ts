import { deepEqual, equal } from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { codex, cliArgs } from '../../agents/codex/adapter.ts';
import { parseCodex } from '../../benchmark/collectors/codex.ts';
import { loadTask } from '../../benchmark/runner/task.ts';
import { workspace } from '../../benchmark/runner/workspace.ts';

test('Codex telemetry maps usage, counts tool items and falls back to the requested model', () => {
  const records = [
    { type: 'thread.started', thread_id: 't1' },
    { type: 'turn.started' },
    { type: 'item.completed', item: { type: 'command_execution', id: 'c1' } },
    { type: 'item.completed', item: { type: 'agent_message', id: 'm1' } },
    { type: 'turn.completed', usage: { input_tokens: 24763, cached_input_tokens: 24448,
      cache_write_input_tokens: 100, output_tokens: 122 } }
  ];
  const result = parseCodex(records.map(record => JSON.stringify(record)).join('\n'), 'gpt-5-codex');
  deepEqual(result, {
    metrics: { inputTokens: 215, outputTokens: 122, cacheReadTokens: 24448, cacheWriteTokens: 100,
      costUsd: null, apiMs: null, turns: 1, toolCalls: 1, permissionModeObserved: null, permissionDenials: null },
    models: ['gpt-5-codex'], outcome: 'completed'
  });
  // No valid turn.completed is an agent error; an explicit failure is too.
  equal(parseCodex('no JSON', 'gpt-5-codex').outcome, 'agent_error');
  equal(parseCodex('{"type":"turn.failed","error":{"message":"x"}}', 'gpt-5-codex').outcome, 'agent_error');
  equal(parseCodex('no JSON', 'gpt-5-codex').metrics.inputTokens, null);
  // A telemetry-reported model takes precedence over the requested fallback.
  const withModel = parseCodex([
    '{"type":"turn.completed","usage":{"input_tokens":1,"output_tokens":1},"model":"gpt-5-codex-mini"}'
  ].join('\n'), 'gpt-5-codex');
  deepEqual(withModel.models, ['gpt-5-codex-mini']);
  deepEqual(cliArgs('gpt-5-codex', true, false),
    ['exec', '--full-auto', '--json', '--skip-git-repo-check', '--model', 'gpt-5-codex', '-']);
  deepEqual(cliArgs('gpt-6.2-sol', false, true),
    ['--ask-for-approval', 'never', 'exec', '--sandbox', 'workspace-write', '--json', '--skip-git-repo-check', '--ephemeral',
      '--model', 'gpt-6.2-sol', '-']);
});

test('the codex adapter runs non-interactively in a scoped workspace and captures its edit', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'arcbench-fake-codex-'));
  const candidate = workspace(resolve('.'), loadTask(resolve('.'), 'T001'), 'layered');
  t.after(() => {
    candidate.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const executable = join(directory, 'fixture-codex.cjs');
  writeFileSync(executable, [
    '#!/usr/bin/env node',
    'const { existsSync, readFileSync, writeFileSync } = require("node:fs");',
    'const args = process.argv.slice(2);',
    'if (args[0] === "--version") { console.log("codex-cli 0.176.0"); process.exit(0); }',
    'if (args[0] === "exec" && args[1] === "--help") { console.log("--json --model --sandbox --ephemeral --skip-git-repo-check"); process.exit(0); }',
    'const model = args[args.indexOf("--model") + 1];',
    'if (args.slice(0, 5).join(" ") !== "--ask-for-approval never exec --sandbox workspace-write" ||',
    '    !args.includes("--json") || !args.includes("--ephemeral") || !args.includes("--skip-git-repo-check") ||',
    '    model !== "gpt-5-codex" || args[args.length - 1] !== "-" || readFileSync(0, "utf8") !== "Fixture prompt" ||',
    '    !existsSync("architectures/layered/server.ts") || existsSync("architectures/clean") || existsSync("tests")) process.exit(12);',
    'writeFileSync("architectures/layered/codex-fixture.ts", "export const fixture = true;");',
    'console.log(JSON.stringify({ type: "thread.started", thread_id: "t1" }));',
    'console.log(JSON.stringify({ type: "turn.started" }));',
    'console.log(JSON.stringify({ type: "item.completed", item: { type: "file_change", id: "f1" } }));',
    'console.log(JSON.stringify({ type: "turn.completed", usage: { input_tokens: 80, output_tokens: 10 } }));',
    ''
  ].join('\n'), { mode: 0o755 });
  const adapter = await codex(executable).prepare();
  equal(adapter.version, '0.176.0');
  const result = await adapter.run({ model: 'gpt-5-codex', prompt: 'Fixture prompt', root: candidate.root,
    profile: 'layered', id: 'fixture', timeoutMs: 1000, signal: new AbortController().signal });
  equal(result.outcome, 'completed');
  deepEqual(result.models, ['gpt-5-codex']);
  equal(result.metrics.inputTokens, 80);
  equal(result.metrics.cacheReadTokens, null);
  equal(result.metrics.cacheWriteTokens, null);
  equal(result.metrics.toolCalls, 1);
  deepEqual(candidate.capture().paths, ['architectures/layered/codex-fixture.ts']);
});
