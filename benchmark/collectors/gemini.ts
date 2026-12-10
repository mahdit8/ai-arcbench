import { modelIdentifier, type AgentMeasurements } from '../runner/agent.ts';

function value(input: unknown, integer = true): number | null {
  return typeof input === 'number' && Number.isFinite(input) && input >= 0 && (!integer || Number.isSafeInteger(input)) ? input : null;
}

function obj(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
}

// Parses `gemini --output-format json`, a single object { response, stats, error }.
// `stats` appears in two documented shapes: a flat form (prompt_tokens, candidate_tokens,
// cached_tokens, model) and a nested form (stats.models[name].tokens.{prompt,candidates,cached}).
// Both are handled; `requested` is the fallback model when stats omits it.
export function parseGemini(text: string, requested: string) {
  let root: Record<string, unknown>;
  try { root = obj(JSON.parse(text.trim())); } catch { root = {}; }
  const stats = obj(root.stats);
  const models = obj(stats.models);
  const modelNames = Object.keys(models);
  const nested = modelNames.length ? obj(obj(models[modelNames[0]]).tokens) : {};

  const prompt = value(stats.prompt_tokens) ?? value(nested.prompt);
  const output = value(stats.candidate_tokens) ?? value(nested.candidates);
  const cached = value(stats.cached_tokens) ?? value(nested.cached);
  const metrics: AgentMeasurements = {
    inputTokens: prompt, outputTokens: output, cacheReadTokens: cached, cacheWriteTokens: null,
    costUsd: null, apiMs: null, turns: null, toolCalls: null,
    permissionModeObserved: null, permissionDenials: null
  };

  const reported = [typeof stats.model === 'string' ? stats.model : '', ...modelNames].filter(id => modelIdentifier.test(id));
  const observed = reported.length ? [...new Set(reported)].sort() : modelIdentifier.test(requested) ? [requested] : [];

  const errored = Object.keys(obj(root.error)).length > 0;
  return {
    metrics, models: observed,
    outcome: !errored && typeof root.response === 'string' ? 'completed' : 'agent_error'
  } as const;
}
