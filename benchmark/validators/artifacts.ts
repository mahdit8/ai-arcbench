import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import AjvModule from 'ajv';
import { artifactNames, summaryText, telemetryText } from '../runner/artifacts.ts';
import { loadTask, sha256 } from '../runner/task.ts';
import { allowedPath, git, workspace } from '../runner/workspace.ts';
import { checksPassed, evaluationOutcome, isolationFor, type Manifest, type Metrics, type TestResults } from '../schemas/run.ts';
import { evaluatorTokens } from '../reporters/tokens.ts';
import { evaluate } from '../runner/evaluator.ts';

const Ajv = AjvModule.default;
const ajv = new Ajv({ ownProperties: true, strict: true });
const schema = (name: string) => JSON.parse(readFileSync(new URL('../schemas/v1/' + name + '.schema.json', import.meta.url), 'utf8'));
const checkManifest = ajv.compile<Manifest>(schema('manifest'));
const checkMetrics = ajv.compile<Metrics>(schema('metrics'));
const checkTests = ajv.compile<TestResults>(schema('test-results'));

export const fileNames = ['manifest.json', ...artifactNames] as const;
export const handlePattern = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/;
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const maxArtifactBytes = 500_000;
const credentialPattern = /(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-(?:ant-|proj-)?[a-zA-Z0-9_-]{20,}|(?:github_pat_|gh[pousr]_)[a-zA-Z0-9_]{20,}|\b(?:AKIA|ASIA)[0-9A-Z]{16}\b)/;
const localData = /(?:\/(?:Users|home)\/[\w.-]+\/|[a-z]:\\Users\\|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i;
export type ArtifactSource = { [K in (typeof fileNames)[number]]: string };

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

export function restrictedText(value: string, file: string) {
  assert(Buffer.byteLength(value, 'utf8') <= maxArtifactBytes && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value),
    file + ' is too large or not supported text.');
  assert(!credentialPattern.test(value), file + ' appears to contain a credential.');
}

function json(text: string, filename: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(filename + ' is not valid JSON.');
  }
}

export function validateArtifacts(repo: string, raw: ArtifactSource) {
  for (const name of fileNames) restrictedText(raw[name], name);
  const manifest: unknown = json(raw['manifest.json'], 'manifest.json');
  const metrics: unknown = json(raw['metrics.json'], 'metrics.json');
  const tests: unknown = json(raw['test-results.json'], 'test-results.json');
  assert(checkManifest(manifest), 'Invalid manifest schema.');
  assert(checkMetrics(metrics), 'Invalid metrics schema.');
  assert(checkTests(tests), 'Invalid test-results schema.');
  if (metrics.testTokens !== undefined) {
    assert(metrics.testTokens === evaluatorTokens(tests), 'Test tokens do not match the independent evaluator.');
  }

  const isLive = manifest.agent !== 'mock';
  const container = isolationFor(manifest) === 'container';
  assert(container
    ? Boolean(manifest.evaluationImage && manifest.agentImage && isLive)
    : manifest.evaluationImage === null && manifest.agentImage === null,
  'Image identifiers must match the reported isolation mode.');

  for (const name of artifactNames) {
    assert(sha256(raw[name]) === manifest.artifactHashes[name], name + ' does not match its digest.');
  }
  assert(summaryText(manifest, metrics, tests) === raw['summary.md'], 'Summary is not the canonical generated text.');
  assert(telemetryText(manifest, metrics) === raw['telemetry.jsonl'], 'Telemetry includes unsupported or inconsistent data.');

  const task = loadTask(repo, manifest.task);
  assert(manifest.baseline === task.baseline && manifest.taskVersion === task.version &&
    manifest.promptSha256 === task.promptHash && manifest.timeoutMs === task.timeoutMs, 'Task metadata does not match the frozen baseline.');
  if (manifest.batchId) {
    assert(manifest.taskTitle === task.title && manifest.isolationMode && 'contributor' in manifest &&
      manifest.cpuCount !== undefined && manifest.memoryMiB !== undefined && manifest.framework === 'node-http' &&
      'provider' in manifest && manifest.observedModelReason === (manifest.modelsObserved.length ? null : manifest.synthetic ? 'synthetic' : 'unreported') &&
      'linesAdded' in metrics && 'linesRemoved' in metrics && 'costCurrency' in metrics, 'Run is missing required batch metadata.');
    const outcome = evaluationOutcome(metrics.agentOutcome, metrics.success);
    assert(tests.overall === outcome.overall && tests.failureReason === outcome.failureReason, 'Overall test outcome is inconsistent.');
    assert(metrics.costUsd === null ? metrics.costSource === null && metrics.costCurrency === null :
      metrics.costSource === 'agent-estimate' && metrics.costCurrency === 'USD', 'Cost metadata is inconsistent.');
    if (!['skipped', 'error'].includes(tests.acceptance) || !['skipped', 'error'].includes(tests.baseline)) {
      assert(tests.evidence, 'Evaluated run is missing test evidence.');
    }
    for (const check of ['acceptance', 'baseline', 'architecture'] as const) {
      const e = tests.evidence?.[check];
      if (!e) continue;
      if (tests[check] === 'passed') assert(e.exitCode === 0 && e.failed === 0 && (e.passed ?? 0) > 0, 'Passing check evidence is inconsistent.');
      if (tests[check] === 'failed') assert(e.exitCode !== 0 && (e.failed ?? 0) > 0, 'Failing check evidence is inconsistent.');
      if (e.tests !== null && e.passed !== null && e.failed !== null) assert(e.tests >= e.passed + e.failed, 'Test counts are inconsistent.');
    }
  }
  const start = Date.parse(manifest.startedAt);
  const finish = Date.parse(manifest.finishedAt);
  assert(Number.isFinite(start) && Number.isFinite(finish) && finish >= start &&
    new Date(start).toISOString() === manifest.startedAt && new Date(finish).toISOString() === manifest.finishedAt,
  'Invalid run timestamps.');

  if (isLive) {
    assert(!manifest.synthetic && manifest.evidence === 'community-submitted', 'Live runs must report community evidence.');
  } else {
    assert(manifest.synthetic && manifest.evidence === 'synthetic' && (manifest.budgetUsd === undefined || manifest.budgetUsd === 0) && !manifest.modelsObserved.length &&
      metrics.costUsd === null, 'Mock runs must be synthetic.');
  }

  const exactModel = !isLive || (manifest.modelsObserved.length === 1 && manifest.modelsObserved[0] === manifest.modelRequested);
  const passed = metrics.agentOutcome === 'completed' && exactModel && checksPassed(tests);
  assert(metrics.success === passed, 'Success conflicts with the recorded results.');
  const patch = raw['changes.patch'];
  assert(tests.scope === 'passed' || !patch, 'Only scope-clean attempts can include a patch.');
  assert(!/^(?:GIT binary patch|Binary files |rename (?:from|to) |copy (?:from|to) |(?:old|new) mode )/m.test(patch), 'Patch uses unsupported changes.');
  for (const mode of patch.matchAll(/^(?:new|deleted) file mode (\d+)$/gm)) assert(mode[1] === '100644', 'Patch has an unsupported file mode.');
  for (const line of patch.split('\n')) {
    if (!line.startsWith('+') || line.startsWith('+++ ')) continue;
    assert(!credentialPattern.test(line) && !localData.test(line), 'Patch appears to include credential or personal data.');
  }

  return { manifest, metrics, tests, patch };
}

export type Run = ReturnType<typeof validateArtifacts> & { submissionPath?: string };

export function readArtifacts(directory: string): ArtifactSource {
  const actual = readdirSync(directory);
  assert(actual.length === fileNames.length, 'Unexpected artifact filename or missing file.');
  return Object.fromEntries(fileNames.map(name => {
    const filepath = join(directory, name);
    const metadata = lstatSync(filepath);
    assert(metadata.isFile() && !metadata.isSymbolicLink() && metadata.nlink === 1 && metadata.size <= maxArtifactBytes,
      'Artifact is not a bounded regular file.');
    const bytes = readFileSync(filepath);
    return [name, new TextDecoder('utf-8', { fatal: true }).decode(bytes)];
  })) as ArtifactSource;
}

export async function verifyPatch(repo: string, run: Run, evaluatorImage?: string) {
  const { manifest, metrics, tests, patch } = run;
  if (!patch) {
    assert(tests.scope !== 'passed' || (metrics.filesChanged === 0 &&
      (!manifest.batchId || (metrics.linesAdded === 0 && metrics.linesRemoved === 0))), 'Changed file count is inconsistent.');
    if (!evaluatorImage) return null;
  }

  const job = workspace(repo, manifest.baseline, manifest.architecture);
  try {
    if (patch) {
      const apply = (options: string[]) => {
        try {
          return git(job.root, ['apply', ...options, '-'], patch);
        } catch {
          throw new Error('Patch is malformed or does not apply to the pinned baseline.');
        }
      };
      const paths = apply(['--numstat', '-z']).split('\0').filter(Boolean);
      assert(paths.length && paths.every(line => {
        const [added, removed, path, ...rest] = line.split('\t');
        return /^\d+$/.test(added) && /^\d+$/.test(removed) && rest.length === 0 && allowedPath(path, manifest.architecture);
      }), 'Patch paths are outside the declared scope.');
      apply(['--check', '--whitespace=nowarn']);
      apply(['--whitespace=nowarn']);
      const captured = job.capture();
      assert(captured.allowed && captured.paths.length === metrics.filesChanged, 'Applied patch conflicts with the recorded file count or scope.');
      if (manifest.batchId) assert(captured.linesAdded === metrics.linesAdded && captured.linesRemoved === metrics.linesRemoved,
        'Applied patch conflicts with the recorded line counts.');
    }

    if (!evaluatorImage || tests.scope !== 'passed') return null;
    return await evaluate(repo, job.root, manifest.architecture, manifest.task, manifest.runId, evaluatorImage);
  } finally {
    job.close();
  }
}

export function assertSubmissionPath(path: string, run?: Run) {
  const chunks = path.split('/');
  assert(chunks.length === 4 && chunks[0] === 'submissions' && /^20\d{2}$/.test(chunks[1]) &&
    handlePattern.test(chunks[2]) && idPattern.test(chunks[3]), 'Invalid repository submission path.');
  if (run) {
    assert(run.manifest.runId === chunks[3] && run.manifest.startedAt.slice(0, 4) === chunks[1],
      'Run path does not match manifest identity.');
  }
  return chunks[3];
}

export const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
