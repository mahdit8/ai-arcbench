import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { platform, release, arch, availableParallelism, totalmem } from 'node:os';
import { parseArgs } from 'node:util';
import { adapters } from './adapters.ts';
import { emptyMeasurements, modelIdentifier } from './agent.ts';
import { profiles } from '../../tooling/profiles.ts';
import { taskIds } from '../../tests/acceptance/suite.ts';
import { checksPassed, evaluationOutcome, type Manifest, type Metrics, type TestResults } from '../schemas/run.ts';
import type { Batch } from '../schemas/batch.ts';
import type { Run } from '../validators/artifacts.ts';
import { evaluatorTokens, tokenBreakdown } from '../reporters/tokens.ts';
import { writeBatch } from '../batches/files.ts';
import { writeArtifacts } from './artifacts.ts';
import { evaluate, skipped } from './evaluator.ts';
import { latestTaskVersion, loadTask, sha256 } from './task.ts';
import { allowedPath, git, workspace } from './workspace.ts';
import { schedule } from './schedule.ts';

const runnerVersion = '0.8.0';
const repo = resolve('.');

const options = {
  agent: { type: 'string', default: 'mock' }, model: { type: 'string' },
  task: { type: 'string', default: 'T001' }, architecture: { type: 'string', default: 'all' },
  'task-version': { type: 'string', default: latestTaskVersion },
  repeat: { type: 'string', default: '1' }, seed: { type: 'string', default: 'arcbench-v1' },
  output: { type: 'string' }, live: { type: 'boolean', default: false },
  'list-agents': { type: 'boolean' },
  'contributor': { type: 'string' }, 'mock-reference': { type: 'boolean', default: false }
} as const;

async function main() {
  const { values: args } = parseArgs({ options });
  if (args['list-agents']) {
    console.log(['mock', ...adapters.keys()].join('\n'));
    return;
  }
  const adapter = adapters.get(args.agent);
  const live = adapter !== undefined;
  if (args.agent !== 'mock' && !live) throw new Error('Unknown agent. Use --list-agents for available adapters.');
  if (args.live !== live) throw new Error('Model-backed agents require explicit --live opt-in.');
  const isolationMode = 'local-workspace' as const;
  const repeat = Number(args.repeat);
  if (!/^[a-zA-Z0-9_.-]{1,100}$/.test(args.seed) || !Number.isInteger(repeat) || repeat < 1 || repeat > 20) {
    throw new Error('Supply a short seed and a repeat count between 1 and 20.');
  }

  const taskSelection = args.task === 'all' ? [...taskIds] : args.task.split(',');
  const architectures = args.architecture === 'all' ? profiles.map(({ id }) => id) : args.architecture.split(',');
  if (!taskSelection.length || new Set(taskSelection).size !== taskSelection.length ||
      !architectures.length || new Set(architectures).size !== architectures.length ||
      !architectures.every(id => profiles.some(profile => profile.id === id))) {
    throw new Error('Select unique task IDs and architecture slugs.');
  }
  const tasks = taskSelection.map(id => loadTask(repo, id, args['task-version']));
  if (args['mock-reference'] && (live || !architectures.includes('simple-monolith'))) {
    throw new Error('The reference fixture requires selecting the simple monolith in mock mode.');
  }
  if (args.contributor && !/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/.test(args.contributor)) {
    throw new Error('Use a lowercase GitHub handle for --contributor.');
  }
  const model = args.model ?? (live ? '' : 'offline-fixture');
  if (!modelIdentifier.test(model)) throw new Error('Supply a model identifier.');
  const design = schedule(tasks, architectures, repeat, args.seed);

  if (live && git(repo, ['status', '--porcelain']).trim()) throw new Error('Commit local evaluator changes before a live run.');
  const session = await adapter?.prepare();
  const agentVersion = session?.version ?? runnerVersion;
  const evaluatorRevision = git(repo, ['rev-parse', 'HEAD']).trim();
  const settingsSha256 = sha256(JSON.stringify(session
    ? { ...session.settings, agentVersion, provider: session.provider, isolationMode }
    : { mockReference: args['mock-reference'] }));
  const batch: Batch = {
    schemaVersion: 1, batchId: randomUUID(), contributor: null, startedAt: new Date().toISOString(),
    agent: args.agent, model, isolationMode, synthetic: !live, mockReference: Boolean(args['mock-reference']),
    architectures, tasks: tasks.map(task => task.id), taskVersion: tasks[0].version, repeat, seed: args.seed, attempts: []
  };
  const runRecords: Run[] = [];
  const outputRoot = args.output ? resolve(args.output) : null;
  const cancellation = new AbortController();
  const cancel = () => cancellation.abort();
  process.once('SIGINT', cancel);
  process.once('SIGTERM', cancel);
  for (const { task, profile, repetition, order } of design) {
    if (cancellation.signal.aborted) {
      batch.attempts.push({ order, runId: null, manifestSha256: null, missingReason: 'batch-interrupted' });
      continue;
    }
    const id = randomUUID();
    const startedAt = new Date().toISOString();
    let patch = '';
    let modelsObserved: string[] = [];
    let measured = emptyMeasurements;
    let agentOutcome: Metrics['agentOutcome'] = 'runner_error';
    let exitCode: number | null = null;
    let wallMs = 0;
    let filesChanged = 0;
    let linesAdded: number | null = null;
    let linesRemoved: number | null = null;
    let tests: TestResults = { ...skipped(), scope: 'skipped' };

    try {
      const job = workspace(repo, task, profile);
      try {
        if (session) {
          const run = await session.run({ id, root: job.root, profile, model, prompt: task.prompt,
            timeoutMs: task.timeoutMs, signal: cancellation.signal });
          ({ metrics: measured, models: modelsObserved, outcome: agentOutcome, exitCode, durationMs: wallMs } = run);
        } else {
          const start = performance.now();
          if (args['mock-reference'] && profile === 'simple-monolith') {
            const fixture = readFileSync(resolve('tests/fixtures/reference-monolith.patch'), 'utf8');
            job.applyPatch(['--whitespace=nowarn'], fixture);
          }
          wallMs = Math.round(performance.now() - start);
          agentOutcome = 'completed';
          exitCode = 0;
        }
        if (cancellation.signal.aborted) agentOutcome = 'canceled';

        try {
          const changes = job.capture();
          filesChanged = changes.paths.length;
          ({ linesAdded, linesRemoved } = changes);
          patch = changes.patch;
          tests.scope = changes.allowed ? 'passed' : 'failed';
          if (!changes.allowed) {
            const outsideScope = changes.paths.filter(path => !allowedPath(path, profile));
            console.error(task.id + ' ' + profile + ' scope check rejected changes' +
              (outsideScope.length ? ' to ' + JSON.stringify(outsideScope) : '.'));
          }
        } catch {
          tests.scope = 'failed';
          console.error(task.id + ' ' + profile + ' could not capture a valid patch.');
        }
        if (tests.scope === 'passed' && !cancellation.signal.aborted) {
          tests = { ...await evaluate(repo, job.root, profile, task.id), scope: 'passed' };
        }
      } finally {
        job.close();
      }
    } catch {
      agentOutcome = 'runner_error';
    }

    const exactModel = !live || (modelsObserved.length === 1 && modelsObserved[0] === model);
    const metrics: Metrics = {
      ...measured, agentOutcome, agentExitCode: exitCode, wallMs, filesChanged, linesAdded, linesRemoved,
      requestCount: null, testTokens: evaluatorTokens(tests), costSource: measured.costUsd === null ? null : 'agent-estimate',
      costCurrency: measured.costUsd === null ? null : 'USD', pricingDate: null,
      success: agentOutcome === 'completed' && exactModel && checksPassed(tests),
      contextPeakTokens: null, retries: null, humanInterventions: cancellation.signal.aborted ? 1 : 0,
      unknownReason: live ? 'Absent from agent telemetry or unavailable for this outcome.' : 'Offline fixture made no model calls.'
    };
    Object.assign(tests, evaluationOutcome(metrics.agentOutcome, metrics.success));
    const status = task.id + ' ' + profile + ' ' + agentOutcome + ' ' + (metrics.success ? 'passed' : 'did not pass');
    if (!outputRoot) {
      const tokens = tokenBreakdown(metrics, tests);
      console.log(status + '. Scope ' + tests.scope + ', acceptance ' + tests.acceptance + ', baseline ' + tests.baseline +
        ', architecture ' + tests.architecture + '. Implementation tokens ' + (tokens.implementationTokens ?? 'N/A') +
        ', test tokens ' + (tokens.testTokens ?? 'N/A') + ', combined tokens ' + (tokens.totalTokens ?? 'N/A') + '.');
      continue;
    }
    const manifest: Omit<Manifest, 'artifactHashes'> = {
      schemaVersion: 1, runId: id, batchId: batch.batchId, contributor: args.contributor ?? null, taskTitle: task.title, framework: 'node-http', provider: session?.provider ?? null,
      observedModelReason: modelsObserved.length ? null : live ? 'unreported' : 'synthetic',
      cpuCount: availableParallelism(), memoryMiB: Math.round(totalmem() / 1_048_576), architecture: profile, language: 'typescript', task: task.id, taskVersion: task.version,
      promptSha256: task.promptHash, workspaceInputSha256: task.workspaceInputSha256, baseline: task.baseline, evaluatorRevision, runnerVersion,
      agent: args.agent, agentVersion, modelRequested: model, modelsObserved,
      settingsSha256, docsCondition: 'none', seed: args.seed, order, repetition, startedAt,
      finishedAt: new Date().toISOString(), timeoutMs: task.timeoutMs,
      platform: [platform(), arch(), release(), process.version].join(' '),
      isolationMode,
      synthetic: !live, evidence: live ? 'community-submitted' : 'synthetic'
    };
    const run = writeArtifacts(outputRoot, manifest, metrics, tests, patch);
    const rawManifest = readFileSync(join(run, 'manifest.json'), 'utf8');
    batch.attempts.push({ order, runId: id, manifestSha256: sha256(rawManifest), missingReason: null });
    runRecords.push({ manifest: JSON.parse(rawManifest), metrics, tests, patch });
    console.log(status + ' ' + run);
  }
  if (outputRoot) {
    const batchPath = join(outputRoot, '.batches', batch.batchId);
    writeBatch(repo, batchPath, batch, runRecords);
    console.log('Batch ' + batchPath);
  }
  if (cancellation.signal.aborted) process.exitCode = 130;
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : 'Benchmark setup failed.');
  process.exitCode = 1;
});
