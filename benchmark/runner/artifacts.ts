import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Manifest, Metrics, TestResults } from '../schemas/run.ts';
import { tokenBreakdown } from '../reporters/tokens.ts';
import { sha256 } from './task.ts';

const pretty = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
export const artifactNames = ['metrics.json', 'test-results.json', 'changes.patch', 'summary.md', 'telemetry.jsonl'] as const;

export function summaryText(manifest: Omit<Manifest, 'artifactHashes'>, metrics: Metrics, tests: TestResults) {
  const isolation = manifest.isolationMode
    ? ['Isolation local-workspace. Directory separation does not restrict the agent’s host OS access.']
    : [];
  const usage = metrics.testTokens === undefined ? [] : [
    '', '| Implementation tokens | Test tokens | Combined tokens |',
    '| ---: | ---: | ---: |',
    '| ' + Object.values(tokenBreakdown(metrics, tests)).map(value => value ?? 'N/A').join(' | ') + ' |', ''
  ];
  const permissionEvidence = metrics.permissionModeObserved === undefined && metrics.permissionDenials === undefined ? [] : [
    'Permission mode reported by the CLI: ' + (metrics.permissionModeObserved ?? 'unknown') +
      '. Reported permission denials: ' + (metrics.permissionDenials ?? 'unknown') + '.'
  ];
  const report = manifest.batchId ? [
    'Feature ' + manifest.taskTitle + '. Scope is the selected backend’s TypeScript. Acceptance details are in the frozen task.',
    'Agent ' + manifest.agent + '/' + manifest.agentVersion + '. Requested model `' + manifest.modelRequested +
      '`. Observed model ' + (manifest.modelsObserved.join(', ') || 'N/A') + '.',
    'Batch `' + manifest.batchId + '`. Repeat ' + manifest.repetition + '. Order ' + manifest.order + '. Seed `' + manifest.seed +
      '`. Baseline `' + manifest.baseline + '`. See the batch report for exact reproduction commands.',
    '', '| Input | Output | Cache read | Cache write | Wall ms |',
    '| ---: | ---: | ---: | ---: | ---: |',
    '| ' + [metrics.inputTokens, metrics.outputTokens, metrics.cacheReadTokens, metrics.cacheWriteTokens, metrics.wallMs]
      .map(value => value ?? 'N/A').join(' | ') + ' |', '',
    ...usage, ...permissionEvidence, '[Patch](changes.patch) · [Test evidence](test-results.json) · [Run metadata](manifest.json)',
    metrics.unknownReason ?? ''
  ] : [];
  return [
    '# Benchmark run ' + manifest.runId, '',
    'Task ' + manifest.task + ' (' + manifest.taskVersion + ') on ' + manifest.architecture + '.',
    'Agent outcome ' + metrics.agentOutcome + '. Evaluation ' + (metrics.success ? 'passed' : 'did not pass') + '.',
    'Acceptance ' + tests.acceptance + ', baseline ' + tests.baseline + ', architecture ' + tests.architecture + ', scope ' + tests.scope + '.',
    ...report, ...isolation, 'Evidence ' + manifest.evidence + '.', ''
  ].join('\n');
}

export function telemetryText(manifest: Omit<Manifest, 'artifactHashes'>, metrics: Metrics) {
  const { agentOutcome, wallMs, apiMs, inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd, turns, toolCalls, permissionModeObserved, permissionDenials } = metrics;
  return JSON.stringify({ type: 'result', agent: manifest.agent, agentOutcome, wallMs, apiMs, inputTokens,
    outputTokens, cacheReadTokens, cacheWriteTokens, costUsd, turns, toolCalls, permissionModeObserved, permissionDenials, modelsObserved: manifest.modelsObserved }) + '\n';
}

export function writeArtifacts(output: string, manifest: Omit<Manifest, 'artifactHashes'>, metrics: Metrics, tests: TestResults, patch: string) {
  const artifacts = {
    'metrics.json': pretty(metrics), 'test-results.json': pretty(tests), 'changes.patch': patch,
    'summary.md': summaryText(manifest, metrics, tests), 'telemetry.jsonl': telemetryText(manifest, metrics)
  };
  const artifactHashes = Object.fromEntries(artifactNames.map(name => [name, sha256(artifacts[name])]));
  mkdirSync(output, { recursive: true });
  const pending = mkdtempSync(join(output, '.pending-'));
  const run = join(output, manifest.runId);
  try {
    for (const name of artifactNames) writeFileSync(join(pending, name), artifacts[name], { flag: 'wx' });
    writeFileSync(join(pending, 'manifest.json'), pretty({ ...manifest, artifactHashes }), { flag: 'wx' });
    renameSync(pending, run);
  } finally {
    rmSync(pending, { recursive: true, force: true });
  }
  return run;
}
