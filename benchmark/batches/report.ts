import { posix } from 'node:path';
import { profiles } from '../../tooling/profiles.ts';
import { taskIds } from '../../tests/acceptance/suite.ts';
import { loadTask } from '../runner/task.ts';
import { schedule } from '../runner/schedule.ts';
import type { Batch } from '../schemas/batch.ts';
import type { Run } from '../validators/artifacts.ts';
import { aggregate } from '../reporters/results.ts';
import { tokenBreakdown } from '../reporters/tokens.ts';

export function runFolder(manifest: Run['manifest'], handle: string) {
  return posix.join('submissions', manifest.startedAt.slice(0, 4), handle, manifest.runId);
}

export function batchFolder(batch: Batch) {
  return batch.contributor
    ? posix.join('submissions', batch.startedAt.slice(0, 4), batch.contributor, 'batches', batch.batchId)
    : posix.join('.batches', batch.batchId);
}

export function setupGuidance(batch: Batch, legacy = false) {
  const guide = legacy ? 'agents/claude-code/README.md' : 'agents/README.md';
  if (!batch.contributor) return 'Use ' + guide + ' in the project for setup and authentication.';
  const label = legacy ? 'Claude Code guide' : 'guide for ' + batch.agent + ' in Agent adapters';
  return 'Use the [' + label + '](' + posix.relative(batchFolder(batch), guide) + ') for setup and authentication.';
}

function command(batch: Batch) {
  const mode = batch.synthetic ? '' : ' --live --model ' + batch.model;
  const tasks = batch.tasks.length === taskIds.length ? 'all' : batch.tasks.join(',');
  const architectures = batch.architectures.length === profiles.length ? 'all' : batch.architectures.join(',');
  return 'npm run benchmark -- --agent ' + batch.agent + mode + ' --task ' + tasks +
    (batch.taskVersion ? ' --task-version ' + batch.taskVersion : '') +
    ' --architecture ' + architectures + ' --repeat ' + batch.repeat + ' --seed ' + batch.seed +
    (batch.mockReference ? ' --mock-reference' : '') + ' --output .runs/reproduce-' + batch.batchId;
}

export function batchReport(repo: string, batch: Batch, runs: Run[]) {
  const tasks = batch.tasks.map(id => loadTask(repo, id, batch.taskVersion));
  const expected = schedule(tasks, batch.architectures, batch.repeat, batch.seed);
  const title = '[Benchmark] ' + (tasks.length === 1 ? tasks[0].id : 'batch') + ' | ' +
    (batch.architectures.length === profiles.length ? 'all-architectures' : batch.architectures.join(',')) +
    ' | ' + batch.agent + '/' + batch.model + ' | ' + batch.batchId;
  const byRun = new Map(runs.map(run => [run.manifest.runId, run]));
  const hasPermissionEvidence = runs.some(({ metrics }) => metrics.permissionModeObserved !== undefined || metrics.permissionDenials !== undefined);
  const splitUsage = runs.some(({ metrics }) => metrics.testTokens !== undefined);
  const usageHeader = splitUsage ? ' Implementation tokens | Test tokens | Combined tokens |' : '';
  const usageAlignment = splitUsage ? ' ---: | ---: | ---: |' : '';
  const show = (metric: number | null) => metric ?? 'N/A';
  const lines = [
    '## Experiment objective', '',
    'Compare token consumption on the same frozen features across the selected architectures.', '',
    ...tasks.map(task => '- **' + task.id + ' v' + task.version + '** ' + task.title +
      '. Prompt SHA-256 `' + task.promptHash + '`. Baseline `' + task.baseline + '`. Scope is the target backend TypeScript.' +
      (task.workspaceInputSha256 ? ' Shared input SHA-256 `' + task.workspaceInputSha256 + '`.' : '')),
    '', '## Run configuration', '',
    'Contributor ' + (batch.contributor ?? runs[0]?.manifest.contributor ?? 'unassigned') + '. Started ' + batch.startedAt + '. Repetitions ' + batch.repeat + '. Seed `' + batch.seed + '`.',
    'Agent ' + batch.agent + '. Requested model `' + batch.model + '`. Isolation ' + batch.isolationMode + '.',
    'TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.',
    ...[...new Set(runs.map(({ manifest: m }) =>
      '- Runner `' + m.runnerVersion + '`, agent `' + m.agentVersion + '`, evaluator `' + m.evaluatorRevision +
      '`, platform `' + m.platform + '`, settings `' + m.settingsSha256 + '`.'))].sort(),
    '', '## Attempts', '',
    '| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write |' + usageHeader + ' Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |',
    '| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |' + usageAlignment + ' ---: | ---: | --- | --- | ---: | --- |'
  ];
  const tableStart = lines.length;
  for (const record of batch.attempts) {
    const slot = expected[record.order - 1];
    const run = byRun.get(record.runId ?? '');
    if (!run) {
      lines.push('| — | ' + slot.task.id + ' | ' + slot.profile + ' | — | — | ' + slot.repetition +
        ' | — | — | — | — |' + (splitUsage ? ' — | — | — |' : '') + ' — | — | ' + (record.missingReason ?? 'missing') + ' | — | — | — |');
      continue;
    }
    const { manifest: m, metrics, tests } = run;
    const path = batch.contributor ? posix.relative(batchFolder(batch), runFolder(m, batch.contributor)) : '../../' + m.runId;
    lines.push('| ' + [m.runId, m.task, m.architecture, m.agent + '/' + m.agentVersion, m.modelsObserved.join(', ') || 'N/A (' + (m.observedModelReason ?? 'unreported') + ')',
      m.repetition, show(metrics.inputTokens), show(metrics.outputTokens), show(metrics.cacheReadTokens),
      show(metrics.cacheWriteTokens), ...(splitUsage ? Object.values(tokenBreakdown(metrics, tests)).map(show) : []), metrics.wallMs, show(metrics.costUsd), metrics.success ? 'passed' :
      metrics.agentOutcome === 'completed' ? 'evaluation failed' : metrics.agentOutcome,
      tests.acceptance + ' / ' + tests.baseline, metrics.humanInterventions,
      '[Summary](' + path + '/summary.md) · [Patch](' + path + '/changes.patch)'].join(' | ') + ' |');
  }

  const tableEnd = lines.length;
  const omitted = batch.attempts.filter(record => record.missingReason === 'not-passed').length;
  const recorded = 'Planned ' + expected.length + '. Recorded ' + runs.length + '.';
  lines.push('', '## Matched totals', '',
    recorded + (batch.publication ? ' Omitted ' + omitted + '.' : '') + ' Not run ' + (expected.length - runs.length - omitted) + '.',
    'Verification level ' + (batch.synthetic ? 'synthetic fixture' : 'community-submitted') + '. N/A indicates unavailable telemetry.',
    ...[...new Set(runs.map(run => run.metrics.unknownReason).filter(Boolean))].sort().map(reason => '- ' + reason));
  // Reuse the public grouping rules while retaining synthetic observations only in this private fixture report.
  const groups = aggregate(runs, true);
  if (batch.publication) lines.push('Implementation token statistics cover submitted passing runs with complete usage.');
  else if (batch.taskVersion) lines.push('Implementation token statistics include all attempts with complete usage, regardless of task outcome.');
  if (splitUsage) lines.push('The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.');
  for (const row of groups) {
    const median = splitUsage && !batch.taskVersion ? row.totalTokens : row.implementationTokens;
    lines.push('- ' + row.task + ' / ' + row.architecture + ' / ' + row.agent + ' / ' + row.model +
      (hasPermissionEvidence ? ' / permission mode ' + (row.permissionModeObserved ?? 'unknown') : '') +
      '. n=' + row.attempts + ', passed=' + row.successes + ', failed=' + row.failures + ', timeouts=' + row.timeouts +
      (batch.taskVersion ? '. Implementation tokens median ' : '. Tokens median ') + show(median.median) +
      (batch.taskVersion ? ' (n=' + median.n + ', Q1 ' : ' (Q1 ') + show(median.q1) + ', Q3 ' + show(median.q3) +
      '). Wall ms median ' + show(row.wallMs.median) + ' (Q1 ' + show(row.wallMs.q1) + ', Q3 ' + show(row.wallMs.q3) + ').');
    if (splitUsage) {
      if (batch.taskVersion) {
        lines.push('  - Test tokens median ' + show(row.testTokens.median) + ' (n=' + row.testTokens.n +
          '). Combined tokens median ' + show(row.totalTokens.median) + ' (n=' + row.totalTokens.n + ').');
      }
      lines.push('  - Token sums · implementation ' + show(row.implementationTokenSum) + ', tests ' +
        show(row.testTokenSum) + ', combined ' + show(row.combinedTokenSum) + '.');
    }
  }
  lines.push('', '## Reproduction', '', '```sh', 'npm ci', command(batch), '```', '',
    setupGuidance(batch),
    'Local mode separates workspace files and uses the participant’s host permissions.',
    'Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.',
    '', '## Contributor checklist', '',
    batch.publication ? '- [ ] Included all passing runs. Non-passing slots have no attached artifacts.' :
      '- [ ] Included all attempts and declared any unattempted slots.',
    '- [ ] Reviewed sanitized artifacts, patch scope and human assistance.',
    '- [ ] Validated artifacts. Only submission paths changed.',
    '- [ ] Used real participant telemetry for public evidence.', '');
  const full = lines.join('\n');
  const body = batch.attempts.length > 30 ? [
    ...lines.slice(0, tableStart + 12), '',
    'See the [full batch report](summary.md) for all ' + batch.attempts.length + ' planned slots and their artifacts.',
    ...lines.slice(tableEnd)
  ].join('\n') : full;
  return { title, body, summary: '# ' + title + '\n\n' + full };
}

export function githubPrBody(body: string, batchPath: string, fork: string, sha: string) {
  if (!/^[a-zA-Z0-9-]+\/[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(fork) || !/^[0-9a-f]{40}$/.test(sha)) {
    throw new Error('Provide --head-repo OWNER/REPO and the full committed --head-sha.');
  }
  return body.replace(/\]\(([^)]+)\)/g, (link, target: string) => {
    const destination = posix.normalize(posix.join(batchPath, target));
    if (!destination.startsWith('submissions/') && !destination.startsWith('agents/')) return link;
    return '](https://github.com/' + fork + '/blob/' + sha + '/' + destination + ')';
  });
}
