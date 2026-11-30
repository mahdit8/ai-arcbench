import type { Metrics } from '../schemas/run.ts';

export type AgentMeasurements = Pick<Metrics, 'inputTokens' | 'outputTokens' | 'cacheReadTokens' | 'cacheWriteTokens' |
  'costUsd' | 'apiMs' | 'turns' | 'toolCalls' | 'permissionModeObserved' | 'permissionDenials'>;

export const emptyMeasurements: AgentMeasurements = {
  inputTokens: null, outputTokens: null, cacheReadTokens: null, cacheWriteTokens: null,
  costUsd: null, apiMs: null, turns: null, toolCalls: null, permissionModeObserved: null, permissionDenials: null
};

export const modelIdentifier = /^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,99}$/;

export type AgentJob = {
  id: string;
  root: string;
  profile: string;
  model: string;
  prompt: string;
  timeoutMs: number;
  signal: AbortSignal;
};

export type AgentSession = {
  version: string;
  provider?: string;
  settings: object;
  run(job: AgentJob): Promise<{
    metrics: AgentMeasurements;
    models: string[];
    durationMs: number;
    exitCode: number | null;
    outcome: Metrics['agentOutcome'];
  }>;
};

export type AgentAdapter = {
  prepare(): Promise<AgentSession>;
};
