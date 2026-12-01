import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import AjvModule from 'ajv';
import { batchFileNames, batchFiles, type BatchSource } from './files.ts';
import { schedule } from '../runner/schedule.ts';
import { originalTaskVersion, sha256 } from '../runner/task.ts';
import type { Batch } from '../schemas/batch.ts';
import { isolationFor } from '../schemas/run.ts';
import { restrictedText, type Run } from '../validators/artifacts.ts';

const validate = new AjvModule.default({ ownProperties: true, strict: true }).compile<Batch>(
  JSON.parse(readFileSync(new URL('../schemas/v1/batch.schema.json', import.meta.url), 'utf8'))
);

export type ReferencedRun = { run: Run; rawManifest: string };

export function parseBatch(raw: string): Batch {
  restrictedText(raw, 'Batch manifest');
  let candidate: unknown;
  try { candidate = JSON.parse(raw); } catch { throw new Error('Batch manifest is not valid JSON.'); }
  if (!validate(candidate)) throw new Error('Invalid batch manifest schema.');
  return candidate;
}

export function readBatch(path: string): BatchSource {
  if (!lstatSync(path).isDirectory() || readdirSync(path).length !== batchFileNames.length) {
    throw new Error('Expected a complete batch directory.');
  }
  return Object.fromEntries(batchFileNames.map(name => {
    const file = join(path, name);
    const info = lstatSync(file);
    if (!info.isFile() || info.nlink !== 1 || info.size > 500_000) throw new Error('Invalid batch file.');
    return [name, new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(file))];
  })) as BatchSource;
}

export function validateBatch(repo: string, files: BatchSource, attempts: ReferencedRun[], submitted = false) {
  const batch = parseBatch(files['manifest.json']);
  const taskVersion = batch.taskVersion ?? originalTaskVersion;
  const design = schedule(batch.tasks.map(id => ({ id })), batch.architectures, batch.repeat, batch.seed);
  if (batch.attempts.length !== design.length || ((submitted || batch.publication) && (!batch.contributor || batch.synthetic || !attempts.length)) ||
      (batch.mockReference && (!batch.synthetic || !batch.architectures.includes('simple-monolith'))) ||
      batch.synthetic !== (batch.agent === 'mock')) {
    throw new Error('Batch status, contributor or expected run matrix is inconsistent.');
  }
  const startedAt = Date.parse(batch.startedAt);
  if (!Number.isFinite(startedAt) || new Date(startedAt).toISOString() !== batch.startedAt) throw new Error('Invalid batch timestamp.');
  const known = new Map(attempts.map(attempt => [attempt.run.manifest.runId, attempt]));
  if (known.size !== attempts.length) throw new Error('Duplicate run ID in the batch.');
  let interrupted = false;
  for (const [index, slot] of design.entries()) {
    const record = batch.attempts[index];
    if (record.order !== slot.order) throw new Error('Unexpected batch schedule order.');
    if (!record.runId) {
      if (record.manifestSha256 !== null) throw new Error('Missing run cannot have a digest.');
      if (record.missingReason === 'batch-interrupted') interrupted = true;
      else if (interrupted || !batch.publication || record.missingReason !== 'not-passed') throw new Error('Missing run needs a valid reason.');
      continue;
    }
    if (interrupted || record.missingReason !== null) throw new Error('Batch interruptions must describe a trailing set of missing runs.');
    const attempt = known.get(record.runId);
    if (!attempt) throw new Error('Missing or duplicate batch run reference.');
    if (batch.publication && !attempt.run.metrics.success) throw new Error('A passed-only batch can contain only successful runs.');
    known.delete(record.runId);
    const m = attempt.run.manifest;
    if (sha256(attempt.rawManifest) !== record.manifestSha256) throw new Error('Batch run manifest digest does not match.');
    if (m.batchId !== batch.batchId || m.task !== slot.task.id || m.taskVersion !== taskVersion || m.architecture !== slot.profile || m.order !== slot.order ||
        m.repetition !== slot.repetition || m.seed !== batch.seed || m.agent !== batch.agent || m.modelRequested !== batch.model ||
        m.synthetic !== batch.synthetic || isolationFor(m) !== batch.isolationMode || Date.parse(m.startedAt) < startedAt ||
        (submitted && m.contributor !== batch.contributor)) throw new Error('Run metadata does not match its batch slot.');
  }
  if (known.size) throw new Error('Batch does not account for every supplied run.');
  const expected = batchFiles(repo, batch, attempts.map(attempt => attempt.run));
  for (const name of batchFileNames.slice(1)) {
    // Preserve previously generated local reports by normalizing their former fixed guidance line.
    const actual = files[name].split('\n').map(line =>
      line.startsWith('Local mode separates workspace files') && sha256(line) === '25bb346750dd9996d80f7b4ce3ce3c0eab180ebe1111a9675fa83171d0e924e8'
        ? 'Local mode separates workspace files and uses the participant’s host permissions.'
        : line
    ).join('\n');
    if (actual !== expected[name]) throw new Error('Batch ' + name + ' does not match the generated report.');
  }
  return batch;
}
