type ModelUsage = {
  inputTokens: number | null; outputTokens: number | null; cacheReadTokens: number | null;
  cacheWriteTokens: number | null; costUsd: number | null; apiMs: number | null;
  turns: number | null; toolCalls: number | null;
};

function value(input: unknown, integer = true): number | null {
  return typeof input === 'number' && Number.isFinite(input) && input >= 0 && (!integer || Number.isSafeInteger(input)) ? input : null;
}

function obj(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
}

export function parseClaude(stream: string) {
  let result: Record<string, unknown> = {};
  const usedTools = new Set<string>();
  const observed = new Set<string>();
  for (const line of stream.trim().split('\n')) {
    if (!line) continue;
    let event: Record<string, unknown>;
    try { event = obj(JSON.parse(line)); } catch { continue; }
    if (event.type === 'result') result = event;
    if (event.type !== 'assistant') continue;
    const message = obj(event.message);
    if (typeof message.model === 'string' && /^[a-zA-Z0-9._-]{1,100}$/.test(message.model)) observed.add(message.model);
    if (!Array.isArray(message.content)) continue;
    for (const block of message.content.map(obj)) {
      if (block.type === 'tool_use' && typeof block.id === 'string') usedTools.add(block.id);
    }
  }

  const usage = obj(result.usage);
  const metrics: ModelUsage = {
    inputTokens: value(usage.input_tokens), outputTokens: value(usage.output_tokens),
    cacheReadTokens: value(usage.cache_read_input_tokens), cacheWriteTokens: value(usage.cache_creation_input_tokens),
    costUsd: value(result.total_cost_usd, false), apiMs: value(result.duration_api_ms),
    turns: value(result.num_turns), toolCalls: result.type === 'result' ? usedTools.size : null
  };
  const reportedModels = Object.keys(obj(result.modelUsage));
  const models = [...new Set([...observed, ...reportedModels])].filter(id => /^[a-zA-Z0-9._-]{1,100}$/.test(id)).sort();

  return {
    metrics, models,
    outcome: result.subtype === 'error_max_budget_usd' ? 'budget_exhausted'
      : result.subtype === 'success' && result.is_error === false ? 'completed' : 'agent_error'
  } as const;
}
