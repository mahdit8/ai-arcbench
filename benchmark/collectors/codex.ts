import { modelIdentifier, type AgentMeasurements } from '../runner/agent.ts';

function value(input: unknown, integer = true): number | null {
  return typeof input === 'number' && Number.isFinite(input) && input >= 0 && (!integer || Number.isSafeInteger(input)) ? input : null;
}

function obj(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
}

const toolItems = new Set(['command_execution', 'file_change', 'mcp_tool_call', 'web_search']);

// Parses `codex exec --json` JSONL. Event types: thread.started, turn.started,
// item.started/updated/completed, turn.completed (carries usage), turn.failed, error.
// Codex does not emit the model id in its events, so `requested` is used as the
// observed model: codex runs exactly the `--model` passed with no helper model.
export function parseCodex(stream: string, requested: string) {
  let usage: Record<string, unknown> = {};
  let completed = false;
  let failed = false;
  let turns = 0;
  const tools = new Set<string>();
  const observed = new Set<string>();

  for (const line of stream.trim().split('\n')) {
    if (!line) continue;
    let event: Record<string, unknown>;
    try { event = obj(JSON.parse(line)); } catch { continue; }
    if (event.type === 'turn.started') turns += 1;
    if (event.type === 'turn.completed') { completed = true; usage = obj(event.usage); }
    if (event.type === 'turn.failed' || event.type === 'error') failed = true;
    if (event.type === 'item.completed') {
      const item = obj(event.item);
      if (typeof item.type === 'string' && toolItems.has(item.type) && typeof item.id === 'string') tools.add(item.id);
    }
    if (typeof event.model === 'string' && modelIdentifier.test(event.model)) observed.add(event.model);
  }

  const input = value(usage.input_tokens);
  const cacheReadTokens = value(usage.cached_input_tokens);
  const cacheWriteTokens = value(usage.cache_write_input_tokens);
  const metrics: AgentMeasurements = {
    inputTokens: input === null ? null : value(input - (cacheReadTokens ?? 0) - (cacheWriteTokens ?? 0)),
    outputTokens: value(usage.output_tokens), cacheReadTokens, cacheWriteTokens,
    costUsd: null, apiMs: null, turns: turns || null, toolCalls: completed ? tools.size : null,
    permissionModeObserved: null, permissionDenials: null
  };
  const reported = [...observed].filter(id => modelIdentifier.test(id));
  const models = reported.length ? [...new Set(reported)].sort() : modelIdentifier.test(requested) ? [requested] : [];

  return { metrics, models, outcome: failed || !completed ? 'agent_error' : 'completed' } as const;
}
