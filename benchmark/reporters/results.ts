import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Run } from '../validators/artifacts.ts';
import { repositoryRoot } from '../validators/artifacts.ts';
import { isolationFor } from '../schemas/run.ts';
import { sumTokens, tokenBreakdown } from './tokens.ts';

export function distribution(values: (number | null)[]) {
  const sorted = values.filter((value): value is number => value !== null).sort((a, b) => a - b);
  function percentile(fraction: number) {
    if (!sorted.length) return null;
    const position = (sorted.length - 1) * fraction;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
  }
  return { n: sorted.length, median: percentile(0.5), q1: percentile(0.25), q3: percentile(0.75) };
}

function stratum({ manifest: m, metrics }: Run) {
  return {
    task: m.task, taskVersion: m.taskVersion, promptSha256: m.promptSha256, architecture: m.architecture,
    language: m.language, baseline: m.baseline, evaluatorRevision: m.evaluatorRevision, runnerVersion: m.runnerVersion,
    agent: m.agent, agentVersion: m.agentVersion, model: m.modelRequested, permissionModeObserved: metrics.permissionModeObserved ?? null,
    settingsSha256: m.settingsSha256, docsCondition: m.docsCondition,
    platform: m.platform, provider: m.provider ?? null, isolationMode: isolationFor(m)
  };
}

export function aggregate(runs: Run[], includeSynthetic = false) {
  const groups = new Map<string, Run[]>();
  for (const run of runs) {
    if (run.manifest.synthetic && !includeSynthetic) continue;
    const key = JSON.stringify(stratum(run));
    const matching = groups.get(key) ?? [];
    matching.push(run);
    groups.set(key, matching);
  }

  return [...groups.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, group]) => {
    const metrics = group.map(run => run.metrics);
    const successes = metrics.filter(metric => metric.success);
    const usage = group.map(({ metrics, tests }) => tokenBreakdown(metrics, tests));
    const implementation = usage.map(tokens => tokens.implementationTokens);
    const testing = usage.map(tokens => tokens.testTokens);
    const combined = usage.map(tokens => tokens.totalTokens);
    const failures = metrics.filter(metric => !metric.success);
    const observedMismatch = group.filter(({ manifest }) => manifest.modelsObserved.length !== 1 ||
      manifest.modelsObserved[0] !== manifest.modelRequested).length;
    const attempts = group.length;
    return {
      ...stratum(group[0]), evidence: group[0].manifest.evidence,
      attempts, successes: successes.length, failures: failures.length,
      withoutExactModelEvidence: observedMismatch, successRate: successes.length / attempts,
      timeouts: metrics.filter(metric => metric.agentOutcome === 'timeout').length,
      cancellations: metrics.filter(metric => metric.agentOutcome === 'canceled').length,
      budgetExhaustions: metrics.filter(metric => metric.agentOutcome === 'budget_exhausted').length,
      implementationTokens: distribution(implementation),
      testTokens: distribution(testing),
      totalTokens: distribution(combined),
      successfulTotalTokens: distribution(combined.filter((_, index) => metrics[index].success)),
      implementationTokenSum: sumTokens(implementation),
      testTokenSum: sumTokens(testing),
      combinedTokenSum: sumTokens(combined),
      inputTokens: distribution(metrics.map(metric => metric.inputTokens)),
      outputTokens: distribution(metrics.map(metric => metric.outputTokens)),
      cacheReadTokens: distribution(metrics.map(metric => metric.cacheReadTokens)),
      cacheWriteTokens: distribution(metrics.map(metric => metric.cacheWriteTokens)),
      wallMs: distribution(metrics.map(metric => metric.wallMs)),
      costUsd: distribution(metrics.map(metric => metric.costUsd)),
      successfulWallMs: distribution(successes.map(metric => metric.wallMs)),
      successfulCostUsd: distribution(successes.map(metric => metric.costUsd))
    };
  });
}

type Summary = ReturnType<typeof aggregate>[number];

export function resultsMarkdown(rows: Summary[]) {
  if (!rows.length) return 'No eligible runs have been accepted yet.';
  const header = '| Task | Architecture | Model | Permission mode | Isolation | Runs | Passed | Failed | Timed out | Median impl. | Median test | Median combined | Median combined on success | Combined sum |\n' +
    '| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |';
  return header + '\n' + rows.map(row => {
    const model = /^[a-zA-Z0-9.][a-zA-Z0-9_.-]*$/.test(row.model) ? row.model : '`' + row.model + '`';
    return '| ' + [row.task + ' ' + row.taskVersion, row.architecture, model, row.permissionModeObserved ?? 'unknown', row.isolationMode, row.attempts, row.successes, row.failures, row.timeouts,
      row.implementationTokens.median ?? '—', row.testTokens.median ?? '—', row.totalTokens.median ?? '—',
      row.successfulTotalTokens.median ?? '—', row.combinedTokenSum ?? '—'].join(' | ') + ' |';
  }).join('\n');
}

function resultsCsv(rows: Summary[]) {
  const fields = ['task', 'taskVersion', 'architecture', 'language', 'baseline', 'promptSha256', 'evaluatorRevision',
    'runnerVersion', 'agent', 'agentVersion', 'model', 'permissionModeObserved', 'settingsSha256', 'docsCondition', 'platform', 'provider', 'isolationMode',
    'evidence', 'attempts', 'successes', 'failures', 'withoutExactModelEvidence', 'successRate',
    'timeouts', 'cancellations', 'budgetExhaustions', 'implementationTokenSum', 'testTokenSum', 'combinedTokenSum'] as const;
  const measures = ['implementationTokens', 'testTokens', 'totalTokens', 'successfulTotalTokens', 'inputTokens', 'outputTokens', 'cacheReadTokens',
    'cacheWriteTokens', 'wallMs', 'costUsd', 'successfulWallMs', 'successfulCostUsd'] as const;
  const stats = ['n', 'median', 'q1', 'q3'] as const;
  function csv(value: string | number | null) {
    let text = value === null ? '' : String(value);
    if (typeof value === 'string' && /^[=@+\-\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }
  return [
    [...fields, ...measures.flatMap(measure => stats.map(stat => measure + '_' + stat))].join(','),
    ...rows.map(row => [...fields.map(field => row[field]), ...measures.flatMap(measure => stats.map(stat => row[measure][stat]))]
      .map(csv).join(','))
  ].join('\n') + '\n';
}

export function generate(repo: string, rows: ReturnType<typeof aggregate>, acceptedRuns: Run[] = []) {
  const results = join(repo, 'results');
  mkdirSync(results, { recursive: true });
  const markdown = resultsMarkdown(rows);
  writeFileSync(join(results, 'results.json'), JSON.stringify({ schemaVersion: 1, rows }, null, 2) + '\n');
  writeFileSync(join(results, 'results.csv'), resultsCsv(rows));
  writeFileSync(join(results, 'leaderboard.md'),
    '# AI ArcBench results\n\n' + markdown + '\n\nEach row describes one matched configuration. ' +
    'See results.json for the full configuration, sample sizes and quartiles. Submitted telemetry is self-reported.\n');
  const details = acceptedRuns.filter(run => !run.manifest.synthetic).sort((a, b) =>
    a.manifest.runId.localeCompare(b.manifest.runId)).map(({ manifest: m, metrics, tests, submissionPath }) => ({
    runId: m.runId, batchId: m.batchId ?? null, ...stratum({ manifest: m, metrics, tests, patch: '' }),
    observedModels: m.modelsObserved, permissionDenials: metrics.permissionDenials ?? null, outcome: metrics.agentOutcome, success: metrics.success, ...tokenBreakdown(metrics, tests),
    wallMs: metrics.wallMs, checks: { acceptance: tests.acceptance, baseline: tests.baseline, architecture: tests.architecture, scope: tests.scope },
    summary: submissionPath ? '../' + submissionPath + '/summary.md' : null
  }));
  writeFileSync(join(results, 'runs.json'), JSON.stringify({ schemaVersion: 1, runs: details }, null, 2) + '\n');
  const rowsMd = details.map(row => '| ' + [row.summary ? '[' + row.runId + '](' + row.summary + ')' : row.runId,
    row.task, row.architecture, row.agent + '/' + row.agentVersion, row.model, row.implementationTokens ?? 'N/A', row.testTokens ?? 'N/A', row.totalTokens ?? 'N/A', row.wallMs,
    row.success ? 'passed' : row.outcome === 'completed' ? 'evaluation failed' : row.outcome].join(' | ') + ' |');
  writeFileSync(join(results, 'runs.md'), '# Accepted attempts\n\n' + (rowsMd.length
    ? ['| Run | Task | Architecture | Agent/version | Model | Implementation tokens | Test tokens | Combined tokens | Wall ms | Outcome |',
      '| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | --- |', ...rowsMd].join('\n') : 'No eligible runs have been accepted yet.') + '\n');
  const path = join(repo, 'README.md');
  const readme = readFileSync(path, 'utf8');
  const start = '<!-- ARCBENCH_RESULTS_START -->';
  const end = '<!-- ARCBENCH_RESULTS_END -->';
  const begin = readme.indexOf(start);
  const finish = readme.indexOf(end);
  if (begin < 0 || finish < begin || readme.indexOf(start, begin + 1) >= 0 || readme.indexOf(end, finish + 1) >= 0) {
    throw new Error('README must contain one ordered pair of generated results markers.');
  }
  writeFileSync(path, readme.slice(0, begin + start.length) + '\n' + markdown + '\n' + readme.slice(finish));
}
