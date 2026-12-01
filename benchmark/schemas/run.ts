import type { TaskId } from '../../tests/acceptance/suite.ts';
import type { Evaluation } from '../runner/evaluator.ts';

export type IsolationMode = 'local-workspace';

export type Manifest = {
  schemaVersion: 1;
  runId: string;
  batchId?: string;
  contributor?: string | null;
  taskTitle?: string;
  provider?: string | null;
  observedModelReason?: 'synthetic' | 'unreported' | null;
  framework?: 'node-http';
  cpuCount?: number;
  memoryMiB?: number;
  architecture: string;
  language: 'typescript';
  task: TaskId;
  taskVersion: string;
  promptSha256: string;
  workspaceInputSha256?: string;
  baseline: string;
  evaluatorRevision: string;
  runnerVersion: string;
  agent: string;
  agentVersion: string;
  modelRequested: string;
  modelsObserved: string[];
  settingsSha256: string;
  docsCondition: 'none';
  seed: string;
  order: number;
  repetition: number;
  startedAt: string;
  finishedAt: string;
  timeoutMs: number;
  budgetUsd?: number;
  platform: string;
  isolationMode?: IsolationMode;
  synthetic: boolean;
  evidence: 'synthetic' | 'community-submitted';
  artifactHashes: Record<'metrics.json' | 'test-results.json' | 'changes.patch' | 'summary.md' | 'telemetry.jsonl', string>;
};

export function isolationFor(manifest: Pick<Manifest, 'isolationMode'>): IsolationMode {
  return manifest.isolationMode ?? 'local-workspace';
}

export const claudePermissionModes = ['default', 'acceptEdits', 'plan', 'auto', 'dontAsk', 'bypassPermissions', 'delegate', 'manual'] as const;
type ObservedPermissionMode = typeof claudePermissionModes[number];

export type Metrics = {
  agentOutcome: 'completed' | 'agent_error' | 'timeout' | 'output_limit' | 'spawn_error' | 'budget_exhausted' | 'runner_error' | 'canceled';
  agentExitCode: number | null;
  success: boolean;
  wallMs: number;
  apiMs: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  cacheReadTokens: number | null;
  cacheWriteTokens: number | null;
  testTokens?: 0 | null;
  costUsd: number | null;
  turns: number | null;
  toolCalls: number | null;
  permissionModeObserved?: ObservedPermissionMode | null;
  permissionDenials?: number | null;
  contextPeakTokens: number | null;
  retries: number | null;
  humanInterventions: number;
  filesChanged: number;
  linesAdded?: number | null;
  linesRemoved?: number | null;
  requestCount?: number | null;
  costSource?: 'agent-estimate' | null;
  costCurrency?: 'USD' | null;
  pricingDate?: string | null;
  unknownReason: string | null;
};

export type SuiteEvidence = { tests: number | null; passed: number | null; failed: number | null; exitCode: number | null };
export type TestResults = Evaluation & {
  scope: 'passed' | 'failed' | 'skipped';
  evidence?: Record<keyof Evaluation, SuiteEvidence>;
  overall?: 'passed' | 'failed' | 'interrupted' | 'error';
  failureReason?: Metrics['agentOutcome'] | 'checks-or-model' | null;
};

export function checksPassed(tests: TestResults) {
  return [tests.acceptance, tests.baseline, tests.architecture, tests.scope].every(status => status === 'passed');
}

export function evaluationOutcome(agentOutcome: Metrics['agentOutcome'], success: boolean) {
  if (success) return { overall: 'passed', failureReason: null } as const;
  if (agentOutcome === 'completed') return { overall: 'failed', failureReason: 'checks-or-model' } as const;
  if (agentOutcome === 'canceled' || agentOutcome === 'timeout') return { overall: 'interrupted', failureReason: agentOutcome } as const;
  return { overall: 'error', failureReason: agentOutcome } as const;
}
