import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isolationFor } from '../schemas/run.ts';
import { sumTokens, tokenBreakdown } from '../reporters/tokens.ts';
import { distribution } from '../reporters/results.ts';
import { readArtifacts, validateArtifacts, type Run } from '../validators/artifacts.ts';
import { pilot, pilotSchedule } from './design.ts';

export function readPilotRuns(repo: string, path: string) {
  return readdirSync(path, { withFileTypes: true }).filter(entry => entry.name !== '.batches' || !entry.isDirectory()).map(entry => {
    if (!entry.isDirectory()) throw new Error('Pilot input must contain run directories only.');
    const run = validateArtifacts(repo, readArtifacts(join(path, entry.name)));
    if (entry.name !== run.manifest.runId) throw new Error('Run directory does not match its manifest.');
    return run;
  });
}

const pairedKey = (task: string, architecture: string, repetition: number) =>
  [task, architecture, repetition].join('/');

export function analyzePilot(runs: Run[], offline: boolean) {
  if (!runs.length) throw new Error('No pilot attempts supplied.');
  const first = runs[0].manifest;
  const comparable = (run: Run) => {
    const m = run.manifest;
    return JSON.stringify([
      m.agent, m.agentVersion, m.modelRequested, m.baseline, m.evaluatorRevision, m.runnerVersion, m.docsCondition,
      m.taskVersion, m.language, m.settingsSha256, run.metrics.permissionModeObserved ?? null, m.platform, m.provider, isolationFor(m), m.timeoutMs, m.budgetUsd
    ]);
  };
  const expected = new Map(pilotSchedule.map(attempt =>
    [pairedKey(attempt.task.id, attempt.profile, attempt.repetition), attempt.order]));
  const byKey = new Map<string, Run>();
  const runIds = new Set<string>();
  const condition = comparable(runs[0]);
  for (const run of runs) {
    const m = run.manifest;
    const key = pairedKey(m.task, m.architecture, m.repetition);
    if (m.synthetic !== offline || comparable(run) !== condition || m.seed !== pilot.seed ||
        expected.get(key) !== m.order || byKey.has(key) || runIds.has(m.runId)) {
      throw new Error('Pilot attempts must be unique, follow the frozen schedule, and match one configuration.');
    }
    if (offline && (run.metrics.success || run.tests.acceptance !== 'failed' || run.tests.baseline !== 'passed' ||
        run.tests.architecture !== 'passed' || run.tests.scope !== 'passed')) {
      throw new Error('Offline preflight expects feature rejection and passing baseline, architecture and scope checks.');
    }
    byKey.set(key, run);
    runIds.add(m.runId);
  }

  const taskSummaries = pilot.tasks.flatMap(task => pilot.architectures.map(architecture => {
    const records = Array.from({ length: pilot.repetitions }, (_, index) =>
      byKey.get(pairedKey(task, architecture, index + 1))).filter((run): run is Run => run !== undefined);
    const attempts = records.map(run => run.metrics);
    const successful = attempts.filter(metric => metric.success);
    const usage = records.map(({ metrics, tests }) => tokenBreakdown(metrics, tests));
    const combined = usage.map(tokens => tokens.totalTokens);
    const failureOutcomes: Record<string, number> = {};
    for (const entry of attempts) {
      if (!entry.success) failureOutcomes[entry.agentOutcome] = (failureOutcomes[entry.agentOutcome] ?? 0) + 1;
    }
    const withoutExactModel = offline ? null : records.filter(({ manifest }) =>
      manifest.modelsObserved.length !== 1 || manifest.modelsObserved[0] !== manifest.modelRequested).length;
    return {
      task, architecture, planned: pilot.repetitions, attempts: attempts.length, missing: pilot.repetitions - attempts.length,
      successes: successful.length, failures: attempts.length - successful.length, withoutExactModel,
      failureOutcomes, timeouts: failureOutcomes.timeout ?? 0,
      successRate: attempts.length ? successful.length / attempts.length : null,
      implementationTokens: distribution(usage.map(tokens => tokens.implementationTokens)),
      testTokens: distribution(usage.map(tokens => tokens.testTokens)),
      combinedTokenSum: sumTokens(combined),
      totalTokens: distribution(combined),
      totalTokensSuccessful: distribution(combined.filter((_, index) => attempts[index].success)),
      wallMsSuccessful: distribution(successful.map(metric => metric.wallMs)),
      costUsdSuccessful: distribution(successful.map(metric => metric.costUsd))
    };
  }));

  const paired = pilot.architectures.filter(architecture => architecture !== pilot.control).map(architecture => {
    let completePairs = 0;
    let bothPassed = 0;
    let treatmentOnlyPassed = 0;
    let controlOnlyPassed = 0;
    let neitherPassed = 0;
    const tokens: number[] = [];
    const elapsed: number[] = [];
    const cost: number[] = [];
    for (const task of pilot.tasks) {
      for (let repetition = 1; repetition <= pilot.repetitions; repetition++) {
        const treatmentRun = byKey.get(pairedKey(task, architecture, repetition));
        const controlRun = byKey.get(pairedKey(task, pilot.control, repetition));
        if (!treatmentRun || !controlRun) continue;
        const treatment = treatmentRun.metrics;
        const control = controlRun.metrics;
        completePairs++;
        if (treatment.success && control.success) {
          bothPassed++;
          const treatmentTokens = tokenBreakdown(treatment, treatmentRun.tests).totalTokens;
          const controlTokens = tokenBreakdown(control, controlRun.tests).totalTokens;
          if (treatmentTokens !== null && controlTokens !== null) tokens.push(treatmentTokens - controlTokens);
          elapsed.push(treatment.wallMs - control.wallMs);
          if (treatment.costUsd !== null && control.costUsd !== null) cost.push(treatment.costUsd - control.costUsd);
        } else if (treatment.success) treatmentOnlyPassed++;
        else if (control.success) controlOnlyPassed++;
        else neitherPassed++;
      }
    }
    return {
      architecture, control: pilot.control, plannedPairs: pilot.tasks.length * pilot.repetitions, completePairs,
      bothPassed, treatmentOnlyPassed, controlOnlyPassed, neitherPassed,
      pairedTokenDifference: distribution(tokens),
      pairedWallMsDifference: distribution(elapsed), pairedCostUsdDifference: distribution(cost)
    };
  });

  return {
    protocolVersion: 1,
    evidence: offline ? 'synthetic-preflight' : 'operator-supplied-pilot',
    model: first.modelRequested, evaluator: first.evaluatorRevision, seed: pilot.seed,
    planned: pilotSchedule.length, recorded: runs.length, missing: pilotSchedule.length - runs.length,
    complete: runs.length === pilotSchedule.length, taskSummaries, paired
  };
}
