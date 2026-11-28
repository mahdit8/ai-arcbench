import type { TaskId } from '../../tests/acceptance/suite.ts';
import type { Evaluation } from '../runner/evaluator.ts';

export type IsolationMode = 'local-workspace' | 'container';

export type Manifest = {
  schemaVersion: 1;
  runId: string;
  architecture: string;
  language: 'typescript';
  task: TaskId;
  taskVersion: string;
  promptSha256: string;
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
  evaluationImage: string | null;
  agentImage: string | null;
  synthetic: boolean;
  evidence: 'synthetic' | 'community-submitted';
  artifactHashes: Record<'metrics.json' | 'test-results.json' | 'changes.patch' | 'summary.md' | 'telemetry.jsonl', string>;
};

export function isolationFor(manifest: Pick<Manifest, 'isolationMode' | 'agentImage' | 'evaluationImage'>): IsolationMode {
  return manifest.isolationMode ?? (manifest.agentImage || manifest.evaluationImage ? 'container' : 'local-workspace');
}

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
  costUsd: number | null;
  turns: number | null;
  toolCalls: number | null;
  contextPeakTokens: number | null;
  retries: number | null;
  humanInterventions: number;
  filesChanged: number;
  unknownReason: string | null;
};

export type TestResults = Evaluation & { scope: 'passed' | 'failed' | 'skipped' };
