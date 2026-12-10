import { deepEqual, equal, match, throws } from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { artifactNames, writeArtifacts } from '../../benchmark/runner/artifacts.ts';
import { git } from '../../benchmark/runner/workspace.ts';
import { latestTaskVersion, loadTask, originalTaskVersion, sha256 } from '../../benchmark/runner/task.ts';
import { evaluationOutcome, type Manifest, type Metrics, type TestResults } from '../../benchmark/schemas/run.ts';
import { readArtifacts, repositoryRoot, validateArtifacts, verifyPatch } from '../../benchmark/validators/artifacts.ts';
import { localBatch, localRuns, prepareBatch, publishedRuns, runsFromRef } from '../../benchmark/validators/submissions.ts';
import { aggregate, generate } from '../../benchmark/reporters/results.ts';
import { schedule } from '../../benchmark/runner/schedule.ts';
import { type Batch } from '../../benchmark/schemas/batch.ts';
import { batchReport, githubPrBody, setupGuidance } from '../../benchmark/batches/report.ts';
import { batchFiles, writeBatch } from '../../benchmark/batches/files.ts';
import { readBatch, validateBatch } from '../../benchmark/batches/validate.ts';

const repo = repositoryRoot;
const task = loadTask(repo, 'T001');
const runId = '413f2a95-e110-4cea-95c5-9a2bfe9696d5';

function manifest(synthetic: boolean): Omit<Manifest, 'artifactHashes'> {
  return {
    schemaVersion: 1, runId, architecture: 'simple-monolith', language: 'typescript',
    task: 'T001', taskVersion: task.version, promptSha256: task.promptHash, baseline: task.baseline,
    evaluatorRevision: '1'.repeat(40), runnerVersion: '0.1.0',
    agent: synthetic ? 'mock' : 'claude-code', agentVersion: synthetic ? '0.1.0' : '2.1.330',
    modelRequested: synthetic ? 'offline-fixture' : 'claude-example',
    modelsObserved: synthetic ? [] : ['claude-example'],
    settingsSha256: '2'.repeat(64), docsCondition: 'none', seed: 'fixture',
    order: 1, repetition: 1, startedAt: '2026-01-01T00:00:00.000Z', finishedAt: '2026-01-01T00:00:01.000Z',
    timeoutMs: task.timeoutMs, platform: 'darwin arm64 25.0.0 v22.23.5',
    isolationMode: 'local-workspace',
    synthetic, evidence: synthetic ? 'synthetic' : 'community-submitted'
  };
}

function metrics(synthetic: boolean): Metrics {
  return {
    agentOutcome: 'completed', agentExitCode: 0, success: true, wallMs: 50, apiMs: null,
    inputTokens: synthetic ? null : 370, outputTokens: synthetic ? null : 50,
    cacheReadTokens: synthetic ? null : 100, cacheWriteTokens: synthetic ? null : 20,
    costUsd: synthetic ? null : 0.01, turns: null, toolCalls: null,
    contextPeakTokens: null, retries: null, humanInterventions: 0, filesChanged: 1, unknownReason: null
  };
}

const tests: TestResults = { scope: 'passed', acceptance: 'passed', baseline: 'passed', architecture: 'passed' };
const patch = readFileSync(join(repo, 'tests/fixtures/reference-monolith.patch'), 'utf8');

function setReleases(repo: string, versions: string[]) {
  const directory = join(repo, 'benchmark');
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'released-task-versions.json'), JSON.stringify(versions));
}

test('submission validator checks artifacts, digests, scope and patch application', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'arcbench-artifacts-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = writeArtifacts(directory, manifest(true), metrics(true), tests, patch);
  const files = readArtifacts(path);
  const validated = validateArtifacts(repo, files);
  equal(files['summary.md'].includes('Isolation local-workspace.'), true);
  equal(validated.manifest.budgetUsd, undefined);
  equal(validateArtifacts(repo, { ...files, 'manifest.json': JSON.stringify({ ...validated.manifest, budgetUsd: 0 }) }).manifest.budgetUsd, 0);
  verifyPatch(repo, validated);

  const invalidIsolation = { ...files, 'manifest.json': JSON.stringify({ ...validated.manifest, isolationMode: 'unsupported' }) };
  throws(() => validateArtifacts(repo, invalidIsolation), /Invalid manifest schema/);
  const legacyRun = { ...files, 'manifest.json': JSON.stringify({ ...validated.manifest, agentImage: null, evaluationImage: null }) };
  equal(validateArtifacts(repo, legacyRun).manifest.isolationMode, 'local-workspace');

  const extra = { ...files, 'metrics.json': '{' };
  throws(() => validateArtifacts(repo, extra), /valid JSON/);
  const sensitive = { ...files, 'changes.patch': 'sk-' + 'x'.repeat(32) };
  throws(() => validateArtifacts(repo, sensitive), /credential/);
  const stale = { ...files, 'summary.md': 'Unverified summary' };
  throws(() => validateArtifacts(repo, stale), /digest/);

  const unsafe = { ...files,
    'changes.patch': patch.replaceAll('architectures/simple-monolith', 'architectures/layered') };
  const header = JSON.parse(unsafe['manifest.json']);
  header.artifactHashes['changes.patch'] = sha256(unsafe['changes.patch']);
  unsafe['manifest.json'] = JSON.stringify(header);
  throws(() => verifyPatch(repo, validateArtifacts(repo, unsafe)), /outside the declared scope/);

  const inconsistent = { ...files, 'metrics.json': JSON.stringify({ ...metrics(true), wallMs: -1 }) };
  throws(() => validateArtifacts(repo, inconsistent), /Invalid metrics/);
  for (const name of artifactNames) equal(sha256(files[name]), validated.manifest.artifactHashes[name]);
  const skipped = { acceptance: 'skipped', architecture: 'skipped', baseline: 'skipped', scope: 'skipped' } as const;
  const badUsage = writeArtifacts(join(directory, 'bad-usage'), manifest(true),
    { ...metrics(true), testTokens: 0, success: false }, skipped, '');
  throws(() => validateArtifacts(repo, readArtifacts(badUsage)), /Test tokens do not match/);

  const revised = loadTask(repo, 'T001', latestTaskVersion);
  equal(revised.baseline, task.baseline);
  equal(revised.promptHash === task.promptHash, false);
  const wrongPrompt = writeArtifacts(join(directory, 'wrong-prompt'), { ...manifest(true), taskVersion: revised.version },
    metrics(true), tests, patch);
  throws(() => validateArtifacts(repo, readArtifacts(wrongPrompt)), /frozen task version/);
  const wrongInput = writeArtifacts(join(directory, 'wrong-input'), {
    ...manifest(true), taskVersion: revised.version, promptSha256: revised.promptHash, workspaceInputSha256: '0'.repeat(64)
  }, metrics(true), tests, patch);
  throws(() => validateArtifacts(repo, readArtifacts(wrongInput)), /frozen task version/);
});

test('reports exclude synthetic data, preserve failed attempts and are stable', t => {
  const directory = mkdtempSync(join(tmpdir(), 'arcbench-report-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const fixture = validateArtifacts(repo, readArtifacts(writeArtifacts(join(directory, 'mock'), manifest(true), metrics(true), tests, patch)));
  const actual = validateArtifacts(repo, readArtifacts(writeArtifacts(join(directory, 'live'), manifest(false), metrics(false), tests, patch)));
  const failed = {
    ...actual, manifest: { ...actual.manifest, runId: '413f2a95-e110-4cea-95c5-9a2bfe9696d6' },
    metrics: { ...actual.metrics, agentOutcome: 'timeout' as const, success: false, costUsd: null, cacheWriteTokens: null, wallMs: 100 }
  };
  const rows = aggregate([fixture, actual, failed]);
  equal(rows.length, 1);
  const [row] = rows;
  equal(row.attempts, 2);
  equal(row.successRate, 0.5);
  equal(row.timeouts, 1);
  deepEqual(row.wallMs, { n: 2, median: 75, q1: 62.5, q3: 87.5 });
  equal(row.costUsd.n, 1);
  equal(row.totalTokens.n, 1);
  equal(row.totalTokens.median, 540);
  equal(row.implementationTokens.median, 540);
  equal(row.testTokens.median, 0);
  equal(row.combinedTokenSum, null);
  equal(row.testTokenSum, 0);
  equal(aggregate([actual])[0].combinedTokenSum, 540);
  const skipped = { ...actual, tests: { acceptance: 'skipped', architecture: 'skipped', baseline: 'skipped', scope: 'skipped' } } as const;
  const skippedRow = aggregate([skipped])[0];
  equal(skippedRow.implementationTokenSum, 540);
  equal(skippedRow.testTokenSum, null);
  equal(skippedRow.combinedTokenSum, null);
  equal(row.successfulTotalTokens.median, 540);
  equal(row.inputTokens.n, 2);
  deepEqual(aggregate([failed, actual, fixture]), rows);
  writeFileSync(join(directory, 'README.md'), '# Test\n<!-- ARCBENCH_RESULTS_START -->\n<!-- ARCBENCH_RESULTS_END -->\n');
  generate(directory, rows);
  const report = readFileSync(join(directory, 'results/results.json'), 'utf8');
  generate(directory, aggregate([actual, failed]));
  equal(readFileSync(join(directory, 'results/results.json'), 'utf8'), report);
});

test('proposed Git submissions are read as blobs and cannot modify tracked files', t => {
  const directory = mkdtempSync(join(tmpdir(), 'arcbench-proposal-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const runGit = (...args: string[]) => git(directory, args);
  const commit = (label: string) => {
    runGit('add', '--all');
    runGit('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', 'commit', '-qm', label);
    return runGit('rev-parse', 'HEAD').trim();
  };
  runGit('init', '-qb', 'main');
  cpSync(join(repo, 'tasks'), join(directory, 'tasks'), { recursive: true });
  setReleases(directory, [originalTaskVersion]);
  writeFileSync(join(directory, 'marker.txt'), 'trusted\n');
  const baseline = commit('trusted snapshot');
  runGit('switch', '-qc', 'proposal');
  const location = join(directory, 'submissions', '2026', 'fixture-user');
  mkdirSync(location, { recursive: true });
  writeArtifacts(location, manifest(false), metrics(false), tests, patch);
  const proposed = commit('test-only simulated proposal');
  runGit('switch', '-q', 'main');
  equal(runsFromRef(directory, baseline, proposed)[0].manifest.runId, runId);

  runGit('switch', '-qc', 'failed-proposal', baseline);
  writeArtifacts(location, manifest(false), { ...metrics(false), success: false }, { ...tests, acceptance: 'failed' }, patch);
  const failed = commit('failed test-only proposal');
  runGit('switch', '-q', 'main');
  throws(() => runsFromRef(directory, baseline, failed), /Only passing runs/);

  runGit('switch', '-q', 'proposal');
  writeFileSync(join(directory, 'marker.txt'), 'changed\n');
  const changed = commit('out of scope');
  runGit('switch', '-q', 'main');
  throws(() => runsFromRef(directory, baseline, changed), /must be additions/);
  equal(readFileSync(join(directory, 'marker.txt'), 'utf8'), 'trusted\n');
});

test('public results stay closed until release and a prepared batch retains only passing runs', t => {
  const scratch = mkdtempSync(join(tmpdir(), 'arcbench-batch-pr-'));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const trusted = join(scratch, 'repo');
  mkdirSync(trusted);
  cpSync(join(repo, 'tasks'), join(trusted, 'tasks'), { recursive: true });
  setReleases(trusted, []);
  writeFileSync(join(trusted, 'README.md'), '# Fixture\n<!-- ARCBENCH_RESULTS_START -->\n<!-- ARCBENCH_RESULTS_END -->\n');
  const runGit = (...args: string[]) => git(trusted, args);
  const commit = (name: string) => {
    runGit('add', '--all');
    runGit('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', 'commit', '-qm', name);
    return runGit('rev-parse', 'HEAD').trim();
  };
  runGit('init', '-qb', 'main');
  const base = commit('trusted');
  runGit('switch', '-qc', 'proposal');

  const batch: Batch = {
    schemaVersion: 1, batchId: randomUUID(), contributor: null, startedAt: manifest(false).startedAt,
    agent: 'codex', model: 'gpt-codex-fixture', isolationMode: 'local-workspace',
    synthetic: false, mockReference: false, architectures: ['simple-monolith', 'layered'], tasks: ['T001'],
    taskVersion: latestTaskVersion, repeat: 2, seed: 'fixture', attempts: []
  };
  const output = join(scratch, 'offline-fixtures');
  const design = schedule([{ id: 'T001' }], batch.architectures, batch.repeat, batch.seed);
  const revised = loadTask(trusted, 'T001', latestTaskVersion);
  const records = design.map(run => {
    const passed = run.profile === 'simple-monolith';
    const measured = { ...metrics(false), inputTokens: passed ? 400 : run.repetition === 1 ? 200 : null, costUsd: null,
      success: passed, testTokens: 0, filesChanged: 0, linesAdded: 0, linesRemoved: 0, requestCount: null,
      costSource: null, costCurrency: null, pricingDate: null,
      unknownReason: 'Absent from agent telemetry or unavailable for this outcome.' } as const;
    const success = { tests: 1, passed: 1, failed: 0, exitCode: 0 };
    const check = { ...tests, ...evaluationOutcome(measured.agentOutcome, passed), acceptance: passed ? 'passed' : 'failed',
      evidence: { acceptance: passed ? success : { tests: 1, passed: 0, failed: 1, exitCode: 1 },
        architecture: success, baseline: success } } as const;
    const directory = writeArtifacts(output, {
      ...manifest(false), runId: randomUUID(), order: run.order, batchId: batch.batchId, contributor: null,
      agent: batch.agent, modelRequested: batch.model, modelsObserved: [batch.model],
      taskVersion: revised.version, promptSha256: revised.promptHash, workspaceInputSha256: revised.workspaceInputSha256,
      taskTitle: task.title, framework: 'node-http', provider: 'fixture-provider', observedModelReason: null, repetition: run.repetition, architecture: run.profile, cpuCount: 4, memoryMiB: 1024
    }, measured, check, '');
    const files = readArtifacts(directory);
    const record = validateArtifacts(trusted, files);
    batch.attempts.push({ order: run.order, runId: record.manifest.runId,
      manifestSha256: sha256(files['manifest.json']), missingReason: null });
    return record;
  });

  const batchPath = join(output, '.batches', batch.batchId);
  writeBatch(trusted, batchPath, batch, records);
  const input = localBatch(trusted, batchPath);
  const evidence = input.runs.map(({ run, rawManifest }) => ({ run, rawManifest }));
  const longDesign = { ...batch, repeat: 20,
    attempts: schedule([{ id: 'T001' }], batch.architectures, 20, batch.seed).map(({ order }) =>
      ({ order, runId: null, manifestSha256: null, missingReason: 'batch-interrupted' as const })) };
  const preview = batchReport(trusted, longDesign, []);
  match(preview.body, /full batch report/);
  equal((preview.summary.match(/batch-interrupted/g) ?? []).length, 40);
  equal((preview.body.match(/batch-interrupted/g) ?? []).length, 12);
  const original = readBatch(batchPath);
  const legacyReport = {
    ...original,
    'summary.md': original['summary.md'].replace(setupGuidance(batch), setupGuidance(batch, true)),
    'pr-body.md': original['pr-body.md'].replace(setupGuidance(batch), setupGuidance(batch, true))
  };
  equal(validateBatch(trusted, legacyReport, evidence).agent, 'codex');
  const changed = JSON.parse(original['manifest.json']);
  changed.attempts[0].manifestSha256 = '0'.repeat(64);
  throws(() => validateBatch(trusted, { ...original, 'manifest.json': JSON.stringify(changed) }, evidence), /digest/);
  const mixed: Batch = { ...batch, taskVersion: originalTaskVersion };
  throws(() => validateBatch(trusted, batchFiles(trusted, mixed, records), evidence), /batch slot/);
  throws(() => validateBatch(trusted, original, evidence.slice(1)), /reference/);
  const duplicate = JSON.parse(original['manifest.json']);
  duplicate.attempts[1].runId = duplicate.attempts[0].runId;
  throws(() => validateBatch(trusted, { ...original, 'manifest.json': JSON.stringify(duplicate) }, evidence), /duplicate/);
  const partial = { ...batch, attempts: batch.attempts.map((attempt, index) => index === 3
    ? { ...attempt, runId: null, manifestSha256: null, missingReason: 'batch-interrupted' as const } : attempt) };
  equal(validateBatch(trusted, batchFiles(trusted, partial, records.slice(0, 3)), evidence.slice(0, 3)).attempts[3].missingReason,
    'batch-interrupted');
  throws(() => prepareBatch(trusted, { ...input, batch: { ...batch, synthetic: true } }, 'fixture-user'), /Only recorded real/);
  throws(() => prepareBatch(trusted, input, 'fixture-user'), /not open for public results/);
  equal(existsSync(join(trusted, 'submissions')), false);
  deepEqual(publishedRuns(trusted), []);

  setReleases(trusted, [latestTaskVersion]);
  throws(() => prepareBatch(trusted, { ...input, runs: input.runs.filter(({ run }) => !run.metrics.success) }, 'fixture-user'),
    /with a passing run/);

  const path = prepareBatch(trusted, input, 'fixture-user');
  const files = readBatch(join(trusted, path));
  match(files['pr-title.txt'], /\[Benchmark\] T001/);
  match(files['pr-title.txt'], /codex\/gpt-codex-fixture/);
  match(files['pr-body.md'], /not-passed/);
  match(files['pr-body.md'], /--agent codex --live --model gpt-codex-fixture/);
  match(files['pr-body.md'], /guide for codex in Agent adapters/);
  match(files['pr-body.md'], /Implementation tokens \| Test tokens \| Combined tokens/);
  match(original['summary.md'], /passed=0, failed=2, timeouts=0\. Implementation tokens median 370 \(n=1/);
  match(files['summary.md'], /Planned 4\. Recorded 2\. Omitted 2\. Not run 0/);
  match(files['summary.md'], /--task-version 0\.3\.0/);
  match(files['summary.md'], /Shared input SHA-256/);
  match(files['summary.md'], /Token sums/);
  const linkedBody = githubPrBody(files['pr-body.md'], path, 'fixture-owner/fixture-repo', base);
  match(linkedBody, /https:\/\/github\.com\/fixture-owner\/fixture-repo\/blob\//);
  match(linkedBody, /\/agents\/README\.md\)/);
  for (const run of records) {
    equal(files['pr-body.md'].includes(run.manifest.runId + '/summary.md'), run.metrics.success);
    equal(files['pr-body.md'].includes(run.manifest.runId + '/changes.patch'), run.metrics.success);
    equal(files['manifest.json'].includes(run.manifest.runId), run.metrics.success);
  }
  const accepted = localRuns(trusted);
  equal(accepted.length, 2);
  deepEqual(publishedRuns(trusted), accepted);
  setReleases(trusted, []);
  deepEqual(publishedRuns(trusted), []);
  setReleases(trusted, [latestTaskVersion]);
  generate(trusted, aggregate(accepted), accepted);
  const index = JSON.parse(readFileSync(join(trusted, 'results/runs.json'), 'utf8'));
  equal(index.runs.length, 2);
  equal(index.runs.every((row: { summary: string }) => row.summary.startsWith('../submissions/')), true);
  rmSync(join(trusted, 'results'), { recursive: true });
  runGit('restore', 'README.md');
  runGit('restore', 'benchmark/released-task-versions.json');
  const head = commit('complete proposal');
  runGit('switch', '-q', 'main');
  throws(() => runsFromRef(trusted, base, head), /not open for public results/);
  setReleases(trusted, [latestTaskVersion]);
  equal(runsFromRef(trusted, base, head).length, 2);
});
