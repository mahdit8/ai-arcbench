import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Batch } from '../schemas/batch.ts';
import type { Run } from '../validators/artifacts.ts';
import { batchReport } from './report.ts';

export const batchFileNames = ['manifest.json', 'summary.md', 'pr-title.txt', 'pr-body.md'] as const;
export type BatchSource = Record<typeof batchFileNames[number], string>;

export function batchFiles(repo: string, batch: Batch, runs: Run[]): BatchSource {
  const report = batchReport(repo, batch, runs);
  return {
    'manifest.json': JSON.stringify(batch, null, 2) + '\n',
    'summary.md': report.summary,
    'pr-title.txt': report.title + '\n',
    'pr-body.md': report.body
  };
}

export function writeBatch(repo: string, path: string, batch: Batch, runs: Run[]) {
  const files = batchFiles(repo, batch, runs);
  mkdirSync(dirname(path), { recursive: true });
  const pending = mkdtempSync(join(dirname(path), '.pending-'));
  try {
    for (const name of batchFileNames) writeFileSync(join(pending, name), files[name], { flag: 'wx' });
    renameSync(pending, path);
  } finally {
    rmSync(pending, { recursive: true, force: true });
  }
}
