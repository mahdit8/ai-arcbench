import { deepEqual, equal, match, ok } from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { claudeCode, cliArgs } from '../../agents/claude-code/adapter.ts';
import { parseClaude } from '../../benchmark/collectors/claude.ts';
import { execute } from '../../benchmark/runner/process.ts';
import { latestTaskVersion, loadTask } from '../../benchmark/runner/task.ts';
import { workspace } from '../../benchmark/runner/workspace.ts';
import { profiles } from '../../tooling/profiles.ts';

test('Claude telemetry retains cache counts and discards agent content', () => {
  const records = [
    { type: 'system', subtype: 'init', permissionMode: 'default', cwd: 'discard this' },
    { type: 'assistant', message: { model: 'claude-example', content: [
      { type: 'text', text: 'discard this' }, { type: 'tool_use', id: 'same', input: { private: 'discard this' } },
      { type: 'tool_use', id: 'same' }
    ] } },
    { type: 'result', subtype: 'success', is_error: false, duration_api_ms: 25, num_turns: 2,
      total_cost_usd: 0.012, permission_denials: [{ tool_input: { private: 'discard this' } }], usage: { input_tokens: 2, output_tokens: 9, cache_read_input_tokens: 10, cache_creation_input_tokens: 11 } }
  ];
  const result = parseClaude(records.map(record => JSON.stringify(record)).join('\n'));
  deepEqual(result, {
    metrics: { inputTokens: 2, outputTokens: 9, cacheReadTokens: 10, cacheWriteTokens: 11,
      costUsd: 0.012, apiMs: 25, turns: 2, toolCalls: 1, permissionModeObserved: 'default', permissionDenials: 1 },
    models: ['claude-example'], outcome: 'completed'
  });
  equal(parseClaude('no JSON').metrics.inputTokens, null);
  equal(parseClaude('{"type":"result","subtype":"error_max_budget_usd"}').outcome, 'budget_exhausted');
  ok(!cliArgs('test').includes('--dangerously-skip-permissions'));
  for (const flag of ['--max-budget-usd', '--permission-prompts', '--allowedTools']) {
    ok(!cliArgs('test').includes(flag));
  }
  const args = cliArgs('test');
  equal(args[args.indexOf('--permission-mode') + 1], 'acceptEdits');
  ok(!args.includes('bypassPermissions'));
  equal(parseClaude('no JSON').metrics.permissionModeObserved, null);
  equal(parseClaude('no JSON').metrics.permissionDenials, null);
});

test('workspace contains one architecture, captures additions and rejects out-of-scope edits', () => {
  const repo = resolve('.');
  const task = loadTask(repo, 'T001');
  const job = workspace(repo, task, 'layered');
  try {
    for (const path of ['.git', 'AGENTS.md', 'tests', 'architectures/clean', 'tasks']) {
      equal(existsSync(join(job.root, path)), false);
    }
    equal(job.capture().patch, '');
    writeFileSync(join(job.root, 'architectures/layered/example.ts'), 'export const example = true;\n');
    match(job.capture().patch, /new file mode 100644/);
    const shared = join(job.root, 'specification/contract.ts');
    equal(readFileSync(shared, 'utf8').includes('percentages?'), false);
    writeFileSync(shared, readFileSync(shared, 'utf8') + '\n');
    const rejected = job.capture();
    equal(rejected.allowed, false);
    equal(rejected.patch, '');
  } finally {
    job.close();
  }
});

test('T001 supplies the same type to all six profiles without counting it as an agent edit', () => {
  const repo = resolve('.');
  const task = loadTask(repo, 'T001', latestTaskVersion);
  const baseContract = readFileSync(join(repo, 'specification/contract.ts'), 'utf8');
  const field = '  percentages?: { memberId: string; basisPoints: number }[];\n';
  for (const { id } of profiles) {
    const job = workspace(repo, task, id);
    try {
      const path = join(job.root, 'specification/contract.ts');
      const shared = readFileSync(path, 'utf8');
      match(shared, /  percentages\?: \{ memberId: string; basisPoints: number \}\[\];/);
      equal(shared.replace(field, ''), baseContract);
      deepEqual(job.capture().paths, []);
      writeFileSync(path, baseContract);
      const changes = job.capture();
      equal(changes.allowed, false);
      deepEqual(changes.paths, ['specification/contract.ts']);
    } finally {
      job.close();
    }
  }
});

test('bounded execution records timeouts and cancellation', async () => {
  const result = await execute(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { timeoutMs: 100 });
  equal(result.error, 'timeout');
  const canceled = await execute(process.execPath, ['-e', 'setInterval(() => {}, 1000)'],
    { timeoutMs: 5000, signal: AbortSignal.abort() });
  equal(canceled.error, 'canceled');
});

test('the local adapter supports the older CLI in a scoped workspace and only auto-accepts edits', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'arcbench-fake-agent-'));
  const candidate = workspace(resolve('.'), loadTask(resolve('.'), 'T001'), 'layered');
  t.after(() => {
    candidate.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const executable = join(directory, 'fixture-cli.cjs');
  writeFileSync(executable, [
    '#!/usr/bin/env node',
    'const { existsSync, readFileSync, writeFileSync } = require("node:fs");',
    'const args = process.argv.slice(2);',
    'if (args[0] === "--version") { console.log("2.1.185 (Claude Code)"); process.exit(0); }',
    'if (args[0] === "--help") { console.log("--safe-mode --permission-mode --tools"); process.exit(0); }',
    'const model = args[args.indexOf("--model") + 1];',
    'if (model !== "fixture/family-v2:0" || args.includes("--bare") || !args.includes("--safe-mode") ||',
    '    ["--permission-prompts","--allowedTools","--dangerously-skip-permissions"].some(flag => args.includes(flag)) ||',
    '    args[args.indexOf("--permission-mode") + 1] !== "acceptEdits" ||',
    '    !args.includes("--no-session-persistence") || readFileSync(0, "utf8") !== "Fixture prompt" ||',
    '    !existsSync("architectures/layered/server.ts") || existsSync("architectures/clean") || existsSync("tests")) process.exit(12);',
    'writeFileSync("architectures/layered/fixture.ts", "export const fixture = true;");',
    'console.log(JSON.stringify({ type: "system", subtype: "init", permissionMode: "acceptEdits" }));',
    'console.log(JSON.stringify({ type: "assistant", message: { model, content: [{ type: "tool_use", id: "fixture-use" }] } }));',
    'console.log(JSON.stringify({ type: "result", subtype: "success", is_error: false, permission_denials: [], usage: { input_tokens: 80, output_tokens: 10 } }));',
    ''
  ].join('\n'), { mode: 0o755 });
  const adapter = await claudeCode(executable).prepare();
  equal(adapter.version, '2.1.185');
  const result = await adapter.run({ model: 'fixture/family-v2:0', prompt: 'Fixture prompt', root: candidate.root,
    profile: 'layered', id: 'fixture', timeoutMs: 1000, signal: new AbortController().signal });
  equal(result.outcome, 'completed');
  deepEqual(result.models, ['fixture/family-v2:0']);
  equal(result.metrics.inputTokens, 80);
  equal(result.metrics.cacheReadTokens, null);
  equal(result.metrics.toolCalls, 1);
  equal(result.metrics.permissionModeObserved, 'acceptEdits');
  equal(result.metrics.permissionDenials, 0);
  deepEqual(candidate.capture().paths, ['architectures/layered/fixture.ts']);
});
