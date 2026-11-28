import { deepEqual, equal, rejects, throws } from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { artifactNames, writeArtifacts } from '../../benchmark/runner/artifacts.ts';
import { git } from '../../benchmark/runner/workspace.ts';
import { loadTask, sha256 } from '../../benchmark/runner/task.ts';
import type { Manifest, Metrics, TestResults } from '../../benchmark/schemas/run.ts';
import { readArtifacts, repositoryRoot, validateArtifacts, verifyPatch } from '../../benchmark/validators/artifacts.ts';
import { runsFromRef } from '../../benchmark/validators/submissions.ts';
import { aggregate, generate } from '../../benchmark/reporters/results.ts';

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
    isolationMode: 'local-workspace', evaluationImage: null, agentImage: null,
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

test('submission validator checks artifacts, digests, scope and patch application', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'arcbench-artifacts-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = writeArtifacts(directory, manifest(true), metrics(true), tests, patch);
  const files = readArtifacts(path);
  const validated = validateArtifacts(repo, files);
  equal(files['summary.md'].includes('Isolation local-workspace.'), true);
  equal(validated.manifest.budgetUsd, undefined);
  equal(validateArtifacts(repo, { ...files, 'manifest.json': JSON.stringify({ ...validated.manifest, budgetUsd: 0 }) }).manifest.budgetUsd, 0);
  equal(await verifyPatch(repo, validated), null);

  const invalidIsolation = { ...files, 'manifest.json': JSON.stringify({ ...validated.manifest, isolationMode: 'container' }) };
  throws(() => validateArtifacts(repo, invalidIsolation), /reported isolation mode/);
  const images = { evaluationImage: 'sha256:' + '3'.repeat(64), agentImage: 'sha256:' + '4'.repeat(64) };
  const oldManifest = { ...manifest(false), isolationMode: undefined, ...images };
  const legacyRun = writeArtifacts(join(directory, 'legacy'), oldManifest, metrics(false), tests, patch);
  equal(validateArtifacts(repo, readArtifacts(legacyRun)).manifest.isolationMode, undefined);

  const extra = { ...files, 'metrics.json': '{' };
  throws(() => validateArtifacts(repo, extra), /valid JSON/);
  const stale = { ...files, 'summary.md': 'Unverified summary' };
  throws(() => validateArtifacts(repo, stale), /digest/);

  const unsafe = { ...files,
    'changes.patch': patch.replaceAll('architectures/simple-monolith', 'architectures/layered') };
  const header = JSON.parse(unsafe['manifest.json']);
  header.artifactHashes['changes.patch'] = sha256(unsafe['changes.patch']);
  unsafe['manifest.json'] = JSON.stringify(header);
  await rejects(verifyPatch(repo, validateArtifacts(repo, unsafe)), /outside the declared scope/);

  const inconsistent = { ...files, 'metrics.json': JSON.stringify({ ...metrics(true), wallMs: -1 }) };
  throws(() => validateArtifacts(repo, inconsistent), /Invalid metrics/);
  for (const name of artifactNames) equal(sha256(files[name]), validated.manifest.artifactHashes[name]);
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
  writeFileSync(join(directory, 'marker.txt'), 'trusted\n');
  const baseline = commit('trusted snapshot');
  runGit('switch', '-qc', 'proposal');
  const location = join(directory, 'submissions', '2026', 'fixture-user');
  mkdirSync(location, { recursive: true });
  writeArtifacts(location, manifest(false), metrics(false), tests, patch);
  const proposed = commit('test-only simulated proposal');
  runGit('switch', '-q', 'main');
  equal(runsFromRef(directory, baseline, proposed)[0].manifest.runId, runId);

  runGit('switch', '-q', 'proposal');
  writeFileSync(join(directory, 'marker.txt'), 'changed\n');
  const changed = commit('out of scope');
  runGit('switch', '-q', 'main');
  throws(() => runsFromRef(directory, baseline, changed), /must be additions/);
  equal(readFileSync(join(directory, 'marker.txt'), 'utf8'), 'trusted\n');
});
