import { lstatSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { deepStrictEqual } from 'node:assert';
import { assertSubmissionPath, fileNames, handlePattern, readArtifacts, repositoryRoot,
  validateArtifacts, verifyPatch, type ArtifactSource, type Run } from './artifacts.ts';
import { git } from '../runner/workspace.ts';
import { requireImage } from '../runner/docker.ts';

function uniqueId(runIds: Set<string>, id: string) {
  if (runIds.has(id)) throw new Error('A run ID is already registered.');
  runIds.add(id);
}

export function localRuns(repo: string, directory = join(repo, 'submissions')) {
  const runIds = new Set<string>();
  const result: Run[] = [];
  function descend(path: string, depth: number) {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (entry.name === '.gitkeep' && depth === 0 && entry.isFile()) continue;
      if (!entry.isDirectory()) throw new Error('Unexpected file in the submission hierarchy.');
      const child = join(path, entry.name);
      if (depth < 2) {
        descend(child, depth + 1);
      } else {
        const path = 'submissions/' + relative(directory, child).split(sep).join('/');
        const run = validateArtifacts(repo, readArtifacts(child));
        uniqueId(runIds, assertSubmissionPath(path, run));
        result.push(run);
      }
    }
  }
  if (!lstatSync(directory, { throwIfNoEntry: false })) return result;
  if (!lstatSync(directory).isDirectory()) throw new Error('Submission root is not a regular directory.');
  descend(directory, 0);
  return result;
}

export function runsFromRef(repo: string, base: string, head: string) {
  if (![base, head].every(ref => /^[0-9a-f]{40}$/.test(ref))) throw new Error('Pass exact Git commit IDs.');
  const raw = git(repo, ['diff', '--name-status', '--no-renames', '-z', base + '...' + head, '--']).split('\0');
  raw.pop();
  const paths = new Map<string, Set<string>>();
  if (!raw.length || raw.length > fileNames.length * 2 * 20) throw new Error('Expected 1–20 complete run additions.');
  for (let index = 0; index < raw.length; index += 2) {
    const [status, filepath] = raw.slice(index, index + 2);
    if (status !== 'A' || !filepath) throw new Error('Submission changes must be additions.');
    const lastSlash = filepath.lastIndexOf('/');
    const folder = filepath.slice(0, lastSlash);
    const file = filepath.slice(lastSlash + 1);
    assertSubmissionPath(folder);
    if (!fileNames.some(name => name === file)) throw new Error('Unsupported submission file.');
    const files = paths.get(folder) ?? new Set<string>();
    if (files.has(file)) throw new Error('Duplicate filename.');
    files.add(file);
    paths.set(folder, files);
  }
  const runIds = new Set(localRuns(repo).map(run => run.manifest.runId));
  return [...paths].map(([path, files]) => {
    if (files.size !== fileNames.length) throw new Error('Add all artifact files together.');
    const inputs = Object.fromEntries(fileNames.map(name => {
      const filename = path + '/' + name;
      const entry = git(repo, ['ls-tree', head, '--', filename]);
      const sha = /^100644 blob ([a-f0-9]{40})\t/.exec(entry)?.[1];
      if (!sha) throw new Error('Submission contains unsupported file mode.');
      const size = Number(git(repo, ['cat-file', '-s', sha]));
      if (!Number.isSafeInteger(size) || size < 0 || size > 500_000) throw new Error('Artifact exceeds the size limit.');
      const text = git(repo, ['cat-file', 'blob', sha]);
      if (Buffer.byteLength(text, 'utf8') !== size || text.includes('\uFFFD')) throw new Error('Artifact must be valid UTF-8.');
      return [name, text];
    })) as ArtifactSource;
    const run = validateArtifacts(repo, inputs);
    uniqueId(runIds, assertSubmissionPath(path, run));
    if (run.manifest.synthetic) throw new Error('Synthetic runs cannot be submitted.');
    return run;
  });
}

async function main() {
  const { values: flags } = parseArgs({ options: {
    run: { type: 'string' }, prepare: { type: 'string' }, base: { type: 'string' }, head: { type: 'string' },
    'evaluator-image': { type: 'string' }
  } });
  const repo = repositoryRoot;
  const candidateDirectory = flags.run && resolve(flags.run);
  const prepared = flags.prepare;
  if (candidateDirectory && (flags.base || flags.head)) throw new Error('Select one input source.');
  if (Boolean(flags.base) !== Boolean(flags.head)) throw new Error('Provide both base and head.');
  if (prepared && (!candidateDirectory || !handlePattern.test(prepared))) throw new Error('Prepare requires a local run and lowercase GitHub handle.');
  const files = candidateDirectory && readArtifacts(candidateDirectory);
  const runs = files ? [validateArtifacts(repo, files)] :
    flags.base && flags.head ? runsFromRef(repo, flags.base, flags.head) : localRuns(repo);
  const image = flags['evaluator-image'];
  if (image) await requireImage(image);
  let reruns = 0;
  for (const run of runs) {
    const verified = await verifyPatch(repo, run, image);
    if (!verified) continue;
    if (Object.values(verified).includes('error')) throw new Error('Trusted evaluator did not complete.');
    if (!Object.values(run.tests).includes('skipped')) {
      const { acceptance, architecture, baseline } = run.tests;
      deepStrictEqual(verified, { acceptance, architecture, baseline }, 'Trusted evaluation disagreed with submitted test results.');
    }
    reruns++;
  }

  if (prepared && files) {
    const [run] = runs;
    if (run.manifest.synthetic) throw new Error('Synthetic runs cannot be submitted.');
    const existing = localRuns(repo).map(entry => entry.manifest.runId);
    if (existing.includes(run.manifest.runId)) throw new Error('Run ID already exists.');
    const root = join(repo, 'submissions', run.manifest.startedAt.slice(0, 4), prepared);
    mkdirSync(root, { recursive: true });
    const pending = mkdtempSync(join(repo, '.submission-'));
    try {
      for (const name of fileNames) writeFileSync(join(pending, name), files[name], { flag: 'wx' });
      const output = join(root, run.manifest.runId);
      renameSync(pending, output);
      console.log('Prepared ' + relative(repo, output));
    } finally {
      rmSync(pending, { recursive: true, force: true });
    }
  }
  console.log('Validated ' + runs.length + ' run(s). Re-evaluated ' + reruns + ' patch(es).');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(error instanceof Error ? error.message : 'Validation failed.');
    process.exitCode = 1;
  });
}
