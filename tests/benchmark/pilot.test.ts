import { deepEqual, equal, throws } from 'node:assert/strict';
import { test } from 'node:test';
import { analyzePilot } from '../../benchmark/pilot/analysis.ts';
import { pilot, pilotSchedule } from '../../benchmark/pilot/design.ts';
import type { Run } from '../../benchmark/validators/artifacts.ts';

function attempt(order: number, success: boolean, wallMs: number): Run {
  const placement = pilotSchedule[order - 1];
  return {
    manifest: {
      runId: 'sample-' + order, architecture: placement.profile, task: placement.task.id,
      order, repetition: placement.repetition, seed: pilot.seed, synthetic: false,
      taskVersion: '0.1.0', evaluatorRevision: 'modelled-evaluator', modelRequested: 'modelled-model', modelsObserved: ['modelled-model'], settingsSha256: 'fixed-settings'
    },
    tests: { acceptance: success ? 'passed' : 'failed', baseline: 'passed', architecture: 'passed', scope: 'passed' },
    metrics: { success, wallMs, inputTokens: wallMs * 10, outputTokens: 100, cacheReadTokens: 20, cacheWriteTokens: 10, costUsd: success ? wallMs / 100 : null, agentOutcome: success ? 'completed' : 'timeout' }
  } as Run;
}

test('pilot pairs successful attempts and reports missing and censored records', () => {
  const find = (architecture: string, repetition: number) => pilotSchedule.find(run =>
    run.task.id === 'T001' && run.profile === architecture && run.repetition === repetition)!.order;
  const successfulTreatment = attempt(find('layered', 1), true, 75);
  const successfulControl = attempt(find(pilot.control, 1), true, 50);
  const failedTreatment = attempt(find('layered', 2), false, 900);
  const secondControl = attempt(find(pilot.control, 2), true, 30);
  const result = analyzePilot([successfulTreatment, successfulControl, failedTreatment, secondControl], false);
  equal(result.complete, false);
  equal(result.missing, 50);
  const layered = result.taskSummaries.find(row => row.task === 'T001' && row.architecture === 'layered')!;
  equal(layered.timeouts, 1);
  equal(layered.successRate, 0.5);
  equal(layered.testTokens.median, 0);
  equal(layered.combinedTokenSum, 10010);
  const pairs = result.paired.find(row => row.architecture === 'layered')!;
  equal(pairs.completePairs, 2);
  equal(pairs.bothPassed, 1);
  equal(pairs.controlOnlyPassed, 1);
  deepEqual(pairs.pairedWallMsDifference, { n: 1, median: 25, q1: 25, q3: 25 });
  equal(pairs.pairedCostUsdDifference.median, 0.25);
  equal(pairs.pairedTokenDifference.median, 250);
});

test('pilot rejects a duplicate, out-of-order or mixed configuration', () => {
  const [first, second] = [attempt(1, false, 900), attempt(2, false, 900)];
  throws(() => analyzePilot([first, first], false), /unique/);
  throws(() => analyzePilot([first, second], true), /unique/);
  throws(() => analyzePilot([first, { ...second, manifest: { ...second.manifest, order: 54 } }], false), /schedule/);
  throws(() => analyzePilot([first, { ...second, manifest: { ...second.manifest, settingsSha256: 'different' } }], false), /configuration/);
  throws(() => analyzePilot([first, { ...second, manifest: { ...second.manifest, taskVersion: '0.2.0' } }], false), /configuration/);
});
