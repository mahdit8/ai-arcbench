import { deepEqual, equal, match, ok } from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { cliArgs } from '../../agents/claude-code/adapter.ts';
import { parseClaude } from '../../benchmark/collectors/claude.ts';
import { execute } from '../../benchmark/runner/process.ts';
import { loadTask } from '../../benchmark/runner/task.ts';
import { workspace } from '../../benchmark/runner/workspace.ts';

test('Claude telemetry retains cache counts and discards agent content', () => {
  const records = [
    { type: 'assistant', message: { model: 'claude-example', content: [
      { type: 'text', text: 'discard this' }, { type: 'tool_use', id: 'same', input: { private: 'discard this' } },
      { type: 'tool_use', id: 'same' }
    ] } },
    { type: 'result', subtype: 'success', is_error: false, duration_api_ms: 25, num_turns: 2,
      total_cost_usd: 0.012, usage: { input_tokens: 2, output_tokens: 9, cache_read_input_tokens: 10, cache_creation_input_tokens: 11 } }
  ];
  const result = parseClaude(records.map(record => JSON.stringify(record)).join('\n'));
  deepEqual(result, {
    metrics: { inputTokens: 2, outputTokens: 9, cacheReadTokens: 10, cacheWriteTokens: 11,
      costUsd: 0.012, apiMs: 25, turns: 2, toolCalls: 1 },
    models: ['claude-example'], outcome: 'completed'
  });
  equal(parseClaude('no JSON').metrics.inputTokens, null);
  equal(parseClaude('{"type":"result","subtype":"error_max_budget_usd"}').outcome, 'budget_exhausted');
  ok(!cliArgs('test').includes('--dangerously-skip-permissions'));
  ok(!cliArgs('test').includes('--max-budget-usd'));
});

test('workspace contains one architecture, captures additions and rejects out-of-scope edits', () => {
  const repo = resolve('.');
  const task = loadTask(repo, 'T001');
  const job = workspace(repo, task.baseline, 'layered');
  try {
    for (const path of ['.git', 'AGENTS.md', 'tests', 'architectures/clean', 'tasks']) {
      equal(existsSync(join(job.root, path)), false);
    }
    equal(job.capture().patch, '');
    writeFileSync(join(job.root, 'architectures/layered/example.ts'), 'export const example = true;\n');
    match(job.capture().patch, /new file mode 100644/);
    const shared = join(job.root, 'specification/contract.ts');
    writeFileSync(shared, readFileSync(shared, 'utf8') + '\n');
    const rejected = job.capture();
    equal(rejected.allowed, false);
    equal(rejected.patch, '');
  } finally {
    job.close();
  }
});

test('bounded execution records timeouts and cancellation', async () => {
  const result = await execute(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { timeoutMs: 100 });
  equal(result.error, 'timeout');
  const canceled = await execute(process.execPath, ['-e', 'setInterval(() => {}, 1000)'],
    { timeoutMs: 5000, signal: AbortSignal.abort() });
  equal(canceled.error, 'canceled');
});
