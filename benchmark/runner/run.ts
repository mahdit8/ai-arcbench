import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { platform, release, arch } from 'node:os';
import { parseArgs } from 'node:util';
import { claudeVersion, runClaude, settings } from '../../agents/claude-code/adapter.ts';
import { profiles } from '../../tooling/profiles.ts';
import { taskIds } from '../../tests/acceptance/suite.ts';
import type { Manifest, Metrics, TestResults } from '../schemas/run.ts';
import { parseClaude } from '../collectors/claude.ts';
import { writeArtifacts } from './artifacts.ts';
import { requireImage } from './docker.ts';
import { evaluate, skipped } from './evaluator.ts';
import { loadTask, sha256 } from './task.ts';
import { git, workspace } from './workspace.ts';

const runnerVersion = '0.1.0';
const repo = resolve('.');

const options = {
  agent: { type: 'string', default: 'mock' }, model: { type: 'string' },
  task: { type: 'string', default: 'T001' }, architecture: { type: 'string', default: 'all' },
  repeat: { type: 'string', default: '1' }, seed: { type: 'string', default: 'arcbench-v1' },
  output: { type: 'string', default: '.runs' }, live: { type: 'boolean', default: false },
  'budget-usd': { type: 'string' }, 'max-total-usd': { type: 'string' },
  'agent-image': { type: 'string' }, 'evaluator-image': { type: 'string' },
  'mock-reference': { type: 'boolean', default: false }
} as const;

async function main() {
  const { values: args } = parseArgs({ options });
  const live = args.agent === 'claude-code';
  if (args.agent !== 'mock' && !live) throw new Error('Select mock or claude-code.');
  if (args.live !== live) throw new Error('Claude Code requires explicit --live approval.');
  const repeat = Number(args.repeat);
  if (!/^[a-zA-Z0-9_.-]{1,100}$/.test(args.seed) || !Number.isInteger(repeat) || repeat < 1 || repeat > 20) {
    throw new Error('Supply a short seed and a repeat count between 1 and 20.');
  }

  const tasks = (args.task === 'all' ? taskIds : [args.task]).map(id => loadTask(repo, id));
  const architectures = profiles.filter(({ id }) => args.architecture === 'all' || args.architecture === id);
  if (!architectures.length) throw new Error('Unknown architecture.');
  if (args['mock-reference'] && (live || args.architecture !== 'simple-monolith')) {
    throw new Error('The offline reference fixture applies only to the mock monolith.');
  }
  const model = args.model ?? (live ? '' : 'offline-fixture');
  if (!/^[a-zA-Z0-9_.-]{1,100}$/.test(model)) throw new Error('Supply a model identifier.');
  const agentImage = live ? args['agent-image'] : undefined;
  const evaluatorImage = live ? args['evaluator-image'] : undefined;
  const budget = live ? Number(args['budget-usd']) : 0;
  const design = tasks.flatMap(task => architectures.flatMap(({ id: profile }) =>
    Array.from({ length: repeat }, (_, index) => ({ task, profile, repetition: index + 1 }))
  )).map(run => ({ ...run, rank: sha256(JSON.stringify([args.seed, run.task.id, run.profile, run.repetition])) }))
    .sort((a, b) => a.rank.localeCompare(b.rank));

  let agentVersion = runnerVersion;
  if (live) {
    const ceiling = Number(args['max-total-usd']);
    const amount = /^(?:\d+)(?:\.\d{1,2})?$/;
    const cents = (value: number) => Math.round(value * 100);
    if (!/^claude-[a-z-]+\d(?:[a-z0-9-]*\d)?-\d{8}$/.test(model) ||
        !amount.test(args['budget-usd'] ?? '') || !amount.test(args['max-total-usd'] ?? '') ||
        !Number.isFinite(ceiling) || !Number.isFinite(budget) || budget <= 0 ||
        cents(budget) * design.length > cents(ceiling) || !agentImage || !evaluatorImage ||
        !process.env.ANTHROPIC_API_KEY) {
      throw new Error('Live runs require a dated Claude model ID, approved per-run and total USD caps, two pinned Docker images and ANTHROPIC_API_KEY.');
    }
    if (git(repo, ['status', '--porcelain']).trim()) throw new Error('Commit local evaluator changes before a live run.');
    await requireImage(agentImage);
    await requireImage(evaluatorImage);
    agentVersion = await claudeVersion(agentImage);
  }

  const evaluatorRevision = git(repo, ['rev-parse', 'HEAD']).trim();
  const settingsSha256 = sha256(JSON.stringify(live
    ? { ...settings, agentVersion, agentImage, evaluatorImage, budget }
    : { mockReference: args['mock-reference'] }));
  const cancellation = new AbortController();
  const cancel = () => cancellation.abort();
  process.once('SIGINT', cancel);
  process.once('SIGTERM', cancel);
  for (const [index, { task, profile, repetition }] of design.entries()) {
    if (cancellation.signal.aborted) break;
    const id = randomUUID();
    const startedAt = new Date().toISOString();
    let patch = '';
    let modelsObserved: string[] = [];
    let measured = parseClaude('').metrics;
    let agentOutcome: Metrics['agentOutcome'] = 'runner_error';
    let exitCode: number | null = null;
    let wallMs = 0;
    let filesChanged = 0;
    let tests: TestResults = { ...skipped(), scope: 'skipped' };

    try {
      const job = workspace(repo, task.baseline, profile);
      try {
        if (live) {
          const run = await runClaude({ id, root: job.root, profile, model, prompt: task.prompt, budget,
            timeoutMs: task.timeoutMs, image: agentImage!, signal: cancellation.signal });
          ({ metrics: measured, models: modelsObserved, outcome: agentOutcome, exitCode, durationMs: wallMs } = run);
        } else {
          const start = performance.now();
          if (args['mock-reference']) {
            const fixture = readFileSync(resolve('tests/fixtures/reference-monolith.patch'), 'utf8');
            git(job.root, ['apply', '--whitespace=nowarn', '-'], fixture);
          }
          wallMs = Math.round(performance.now() - start);
          agentOutcome = 'completed';
          exitCode = 0;
        }
        if (cancellation.signal.aborted) agentOutcome = 'canceled';

        try {
          const changes = job.capture();
          filesChanged = changes.paths.length;
          patch = changes.patch;
          tests.scope = changes.allowed ? 'passed' : 'failed';
        } catch {
          tests.scope = 'failed';
        }
        if (tests.scope === 'passed' && !cancellation.signal.aborted) {
          tests = { ...await evaluate(repo, job.root, profile, task.id, id, evaluatorImage), scope: 'passed' };
        }
      } finally {
        job.close();
      }
    } catch {
      agentOutcome = 'runner_error';
    }

    const exactModel = !live || (modelsObserved.length === 1 && modelsObserved[0] === model);
    const metrics: Metrics = {
      ...measured, agentOutcome, agentExitCode: exitCode, wallMs, filesChanged,
      success: agentOutcome === 'completed' && exactModel && Object.values(tests).every(result => result === 'passed'),
      contextPeakTokens: null, retries: null, humanInterventions: cancellation.signal.aborted ? 1 : 0,
      unknownReason: live ? 'Absent from the supported Claude output or unavailable for this outcome.' : 'Offline fixture made no model calls.'
    };
    const manifest: Omit<Manifest, 'artifactHashes'> = {
      schemaVersion: 1, runId: id, architecture: profile, language: 'typescript', task: task.id, taskVersion: task.version,
      promptSha256: task.promptHash, baseline: task.baseline, evaluatorRevision, runnerVersion,
      agent: args.agent === 'claude-code' ? args.agent : 'mock', agentVersion, modelRequested: model, modelsObserved,
      settingsSha256, docsCondition: 'none', seed: args.seed, order: index + 1, repetition, startedAt,
      finishedAt: new Date().toISOString(), timeoutMs: task.timeoutMs, budgetUsd: budget,
      platform: [platform(), arch(), release(), process.version].join(' '),
      evaluationImage: evaluatorImage ?? null, agentImage: agentImage ?? null,
      synthetic: !live, evidence: live ? 'community-submitted' : 'synthetic'
    };
    const run = writeArtifacts(resolve(args.output), manifest, metrics, tests, patch);
    console.log(task.id + ' ' + profile + ' ' + agentOutcome + ' ' + (metrics.success ? 'passed' : 'did not pass') + ' ' + run);
  }
  if (cancellation.signal.aborted) process.exitCode = 130;
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : 'Benchmark setup failed.');
  process.exitCode = 1;
});
