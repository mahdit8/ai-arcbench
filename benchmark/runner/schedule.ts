import { sha256 } from './task.ts';

export function schedule<T extends { id: string }>(tasks: readonly T[], profiles: readonly string[], repeat: number, seed: string) {
  return tasks.flatMap(task => profiles.flatMap(profile =>
    Array.from({ length: repeat }, (_, index) => ({ task, profile, repetition: index + 1 }))
  )).map(run => ({ ...run, rank: sha256(JSON.stringify([seed, run.task.id, run.profile, run.repetition])) }))
    .sort((a, b) => a.rank.localeCompare(b.rank))
    .map((run, index) => ({ ...run, order: index + 1 }));
}
