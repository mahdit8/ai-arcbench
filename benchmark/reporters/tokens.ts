import type { Metrics } from '../schemas/run.ts';

export const tokenFields = ['inputTokens', 'outputTokens', 'cacheReadTokens', 'cacheWriteTokens'] as const;

export function totalTokens(metrics: Pick<Metrics, typeof tokenFields[number]>): number | null {
  let total = 0;
  for (const field of tokenFields) {
    const count = metrics[field];
    if (typeof count !== 'number') return null;
    total += count;
  }
  return Number.isSafeInteger(total) ? total : null;
}
