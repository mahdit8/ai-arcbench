import type { Metrics, TestResults } from '../schemas/run.ts';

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

export function evaluatorTokens(tests: TestResults): 0 | null {
  return [tests.acceptance, tests.baseline, tests.architecture].some(status => status !== 'skipped') ? 0 : null;
}

export function tokenBreakdown(metrics: Metrics, tests: TestResults) {
  const implementationTokens = totalTokens(metrics);
  const testTokens = evaluatorTokens(tests);
  return {
    implementationTokens,
    testTokens,
    totalTokens: implementationTokens === null || testTokens === null ? null : implementationTokens + testTokens
  };
}

export function sumTokens(values: (number | null)[]): number | null {
  if (!values.length) return null;
  let total = 0;
  for (const value of values) {
    if (value === null) return null;
    total += value;
  }
  return Number.isSafeInteger(total) ? total : null;
}
