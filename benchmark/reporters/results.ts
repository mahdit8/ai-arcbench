import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Run } from '../validators/artifacts.ts';
import { repositoryRoot } from '../validators/artifacts.ts';
import { localRuns } from '../validators/submissions.ts';
import { isolationFor } from '../schemas/run.ts';
import { totalTokens } from './tokens.ts';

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

function stratum({ manifest: m }: Run) {
  return {
    task: m.task, taskVersion: m.taskVersion, promptSha256: m.promptSha256, architecture: m.architecture,
    language: m.language, baseline: m.baseline, evaluatorRevision: m.evaluatorRevision, runnerVersion: m.runnerVersion,
    agent: m.agent, agentVersion: m.agentVersion, model: m.modelRequested,
    settingsSha256: m.settingsSha256, docsCondition: m.docsCondition,
    platform: m.platform, isolationMode: isolationFor(m), agentImage: m.agentImage, evaluationImage: m.evaluationImage
  };
}

export function aggregate(runs: Run[]) {
  const groups = new Map<string, Run[]>();
  for (const run of runs) {
    if (run.manifest.synthetic) continue;
    const key = JSON.stringify(stratum(run));
    const matching = groups.get(key) ?? [];
    matching.push(run);
    groups.set(key, matching);
  }

  return [...groups.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, group]) => {
    const metrics = group.map(run => run.metrics);
    const successes = metrics.filter(metric => metric.success);
    const failures = metrics.filter(metric => !metric.success);
    const observedMismatch = group.filter(({ manifest }) => manifest.modelsObserved.length !== 1 ||
      manifest.modelsObserved[0] !== manifest.modelRequested).length;
    const attempts = group.length;
    return {
      ...stratum(group[0]), evidence: 'community-submitted',
      attempts, successes: successes.length, failures: failures.length,
      withoutExactModelEvidence: observedMismatch, successRate: successes.length / attempts,
      timeouts: metrics.filter(metric => metric.agentOutcome === 'timeout').length,
      cancellations: metrics.filter(metric => metric.agentOutcome === 'canceled').length,
      budgetExhaustions: metrics.filter(metric => metric.agentOutcome === 'budget_exhausted').length,
      totalTokens: distribution(metrics.map(totalTokens)),
      successfulTotalTokens: distribution(successes.map(totalTokens)),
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
  const header = '| Task | Architecture | Model | Isolation | Runs | Passed | Failed | Timed out | Median tokens per attempt | Median tokens per success |\n' +
    '| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |';
  return header + '\n' + rows.map(row => {
    const model = /^[a-zA-Z0-9.][a-zA-Z0-9_.-]*$/.test(row.model) ? row.model : '`' + row.model + '`';
    return '| ' + [row.task + ' ' + row.taskVersion, row.architecture, model, row.isolationMode, row.attempts, row.successes, row.failures,
      row.timeouts, row.totalTokens.median ?? '—', row.successfulTotalTokens.median ?? '—'].join(' | ') + ' |';
  }).join('\n');
}

function resultsCsv(rows: Summary[]) {
  const fields = ['task', 'taskVersion', 'architecture', 'language', 'baseline', 'promptSha256', 'evaluatorRevision',
    'runnerVersion', 'agent', 'agentVersion', 'model', 'settingsSha256', 'docsCondition', 'platform', 'isolationMode', 'agentImage',
    'evaluationImage', 'evidence', 'attempts', 'successes', 'failures', 'withoutExactModelEvidence', 'successRate',
    'timeouts', 'cancellations', 'budgetExhaustions'] as const;
  const measures = ['totalTokens', 'successfulTotalTokens', 'inputTokens', 'outputTokens', 'cacheReadTokens',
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

export function generate(repo: string, rows = aggregate(localRuns(repo))) {
  const results = join(repo, 'results');
  mkdirSync(results, { recursive: true });
  const markdown = resultsMarkdown(rows);
  writeFileSync(join(results, 'results.json'), JSON.stringify({ schemaVersion: 1, rows }, null, 2) + '\n');
  writeFileSync(join(results, 'results.csv'), resultsCsv(rows));
  writeFileSync(join(results, 'leaderboard.md'),
    '# AI ArcBench results\n\n' + markdown + '\n\nEach row describes one matched configuration. ' +
    'See results.json for the full configuration, sample sizes and quartiles. Submitted telemetry is self-reported.\n');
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
