import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { assertSubmissionPath, fileNames, handlePattern, readArtifacts, repositoryRoot,
  validateArtifacts, verifyPatch, type ArtifactSource, type Run } from './artifacts.ts';
import { git } from '../runner/workspace.ts';
import { batchFileNames, batchFiles, type BatchSource } from '../batches/files.ts';
import { batchFolder, githubPrBody, runFolder } from '../batches/report.ts';
import { parseBatch, readBatch, validateBatch, type ReferencedRun } from '../batches/validate.ts';
import { originalTaskVersion, sha256 } from '../runner/task.ts';
import type { Batch } from '../schemas/batch.ts';

function releasedTaskVersions(repo: string) {
  const versions: unknown = JSON.parse(readFileSync(join(repo, 'benchmark', 'released-task-versions.json'), 'utf8'));
  if (!Array.isArray(versions) || !versions.every(version => typeof version === 'string' && /^\d+\.\d+\.\d+$/.test(version))) {
    throw new Error('Released task versions must be a list of version numbers.');
  }
  return new Set<string>(versions);
}

function assertPublishable(run: Run, releases: ReadonlySet<string>) {
  if (run.manifest.synthetic) throw new Error('Synthetic runs cannot be submitted.');
  if (!run.metrics.success) throw new Error('Only passing runs can be submitted.');
  if (!releases.has(run.manifest.taskVersion)) throw new Error('This task version is not open for public results.');
}

function uniqueId(runIds: Set<string>, id: string) {
  if (runIds.has(id)) throw new Error('A run ID is already registered.');
  runIds.add(id);
}

function referenced(repo: string, files: ArtifactSource): ReferencedRun {
  return { run: validateArtifacts(repo, files), rawManifest: files['manifest.json'] };
}

function checkGroups(repo: string, runs: ReferencedRun[], batches: { path: string; files: BatchSource }[]) {
  const grouped = new Map<string, ReferencedRun[]>();
  for (const run of runs) {
    const id = run.run.manifest.batchId;
    if (!id) continue;
    const group = grouped.get(id) ?? [];
    group.push(run);
    grouped.set(id, group);
  }

  for (const { path, files } of batches) {
    const manifest = parseBatch(files['manifest.json']);
    const group = grouped.get(manifest.batchId);
    if (!group || batchFolder(manifest) !== path) throw new Error('Batch submission path or references are invalid.');
    validateBatch(repo, files, group, true);
    grouped.delete(manifest.batchId);
  }
  if (grouped.size) throw new Error('Every new run must belong to a complete submitted batch.');
}

export function localRuns(repo: string, directory = join(repo, 'submissions')) {
  const runIds = new Set<string>();
  const result: ReferencedRun[] = [];
  const batches: { path: string; files: BatchSource }[] = [];
  function descend(path: string, depth: number) {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (entry.name === '.gitkeep' && depth === 0 && entry.isFile()) continue;
      if (!entry.isDirectory()) throw new Error('Unexpected file in the submission hierarchy.');
      const child = join(path, entry.name);
      const relativePath = 'submissions/' + relative(directory, child).split(sep).join('/');
      if (depth < 2) {
        descend(child, depth + 1);
      } else if (depth === 2 && entry.name === 'batches') {
        descend(child, depth + 1);
      } else if (depth === 3) {
        batches.push({ path: relativePath, files: readBatch(child) });
      } else {
        const record = referenced(repo, readArtifacts(child));
        uniqueId(runIds, assertSubmissionPath(relativePath, record.run));
        record.run.submissionPath = relativePath;
        result.push(record);
      }
    }
  }
  if (!lstatSync(directory, { throwIfNoEntry: false })) return result.map(record => record.run);
  if (!lstatSync(directory).isDirectory()) throw new Error('Submission root is not a regular directory.');
  descend(directory, 0);
  checkGroups(repo, result, batches);
  return result.map(record => record.run);
}

export function publishedRuns(repo: string) {
  const releases = releasedTaskVersions(repo);
  if (!releases.size) return [];
  return localRuns(repo).filter(run => !run.manifest.synthetic && run.metrics.success && releases.has(run.manifest.taskVersion));
}

function gitBlob(repo: string, head: string, path: string) {
  const entry = git(repo, ['ls-tree', head, '--', path]);
  const sha = /^100644 blob ([a-f0-9]{40})\t/.exec(entry)?.[1];
  if (!sha) throw new Error('Submission contains unsupported file mode.');
  const size = Number(git(repo, ['cat-file', '-s', sha]));
  if (!Number.isSafeInteger(size) || size < 0 || size > 500_000) throw new Error('Artifact exceeds the size limit.');
  const text = git(repo, ['cat-file', 'blob', sha]);
  if (Buffer.byteLength(text, 'utf8') !== size || text.includes('\uFFFD')) throw new Error('Artifact must be valid UTF-8.');
  return text;
}

export function runsFromRef(repo: string, base: string, head: string) {
  if (![base, head].every(ref => /^[0-9a-f]{40}$/.test(ref))) throw new Error('Pass exact Git commit IDs.');
  const raw = git(repo, ['diff', '--name-status', '--no-renames', '-z', base + '...' + head, '--']).split('\0');
  raw.pop();
  const paths = new Map<string, Set<string>>();
  if (!raw.length || raw.length > (fileNames.length * 360 + batchFileNames.length) * 2) throw new Error('Expected one complete batch of up to 360 runs.');
  for (let index = 0; index < raw.length; index += 2) {
    const [status, filepath] = raw.slice(index, index + 2);
    if (status !== 'A' || !filepath) throw new Error('Submission changes must be additions.');
    const lastSlash = filepath.lastIndexOf('/');
    const folder = filepath.slice(0, lastSlash);
    const file = filepath.slice(lastSlash + 1);
    const pieces = folder.split('/');
    const isBatch = pieces.length === 5 && pieces[3] === 'batches';
    assertSubmissionPath(isBatch ? pieces.slice(0, 3).concat(pieces[4]).join('/') : folder);
    const allowed: readonly string[] = isBatch ? batchFileNames : fileNames;
    if (!allowed.includes(file)) throw new Error('Unsupported submission file.');
    const files = paths.get(folder) ?? new Set<string>();
    if (files.has(file)) throw new Error('Duplicate filename.');
    files.add(file);
    paths.set(folder, files);
  }
  const runIds = new Set(localRuns(repo).map(run => run.manifest.runId));
  const releases = releasedTaskVersions(repo);
  const runs: ReferencedRun[] = [];
  const batches: { path: string; files: BatchSource }[] = [];
  for (const [path, files] of paths) {
    const isBatch = path.split('/').length === 5;
    const names = isBatch ? batchFileNames : fileNames;
    if (files.size !== names.length) throw new Error('Add all artifact files together.');
    const inputs = Object.fromEntries(names.map(name => [name, gitBlob(repo, head, path + '/' + name)]));
    if (isBatch) {
      batches.push({ path, files: inputs as BatchSource });
    } else {
      const record = referenced(repo, inputs as ArtifactSource);
      uniqueId(runIds, assertSubmissionPath(path, record.run));
      assertPublishable(record.run, releases);
      record.run.submissionPath = path;
      runs.push(record);
    }
  }
  if (batches.length > 1 || (batches.length === 1 && runs.some(({ run }) => !run.manifest.batchId))) {
    throw new Error('Use one PR for one batch of related attempts.');
  }
  checkGroups(repo, runs, batches);
  return runs.map(record => record.run);
}

export function localBatch(repo: string, source: string) {
  const files = readBatch(source);
  const manifest = parseBatch(files['manifest.json']);
  if (source.split(sep).at(-1) !== manifest.batchId) throw new Error('Batch directory does not match its ID.');
  const runs = manifest.attempts.flatMap(({ runId }) => {
    if (!runId) return [];
    const files = readArtifacts(join(source, '..', '..', runId));
    return [{ ...referenced(repo, files), files }];
  });
  const batch = validateBatch(repo, files, runs);
  return { batch, runs };
}

export function prepareBatch(repo: string, input: ReturnType<typeof localBatch>, contributor: string) {
  if (!handlePattern.test(contributor)) throw new Error('Invalid GitHub contributor handle.');
  if (input.batch.synthetic || !input.runs.length) throw new Error('Only recorded real batches can be prepared for submission.');
  const passed = input.runs.filter(record => record.run.metrics.success);
  if (!passed.length) throw new Error('Only batches with a passing run can be prepared for submission.');
  const releases = releasedTaskVersions(repo);
  if (!releases.has(input.batch.taskVersion ?? originalTaskVersion)) throw new Error('This task version is not open for public results.');
  const batch: Batch = { ...input.batch, contributor, publication: 'passed-only' };
  const registered = new Set(localRuns(repo).map(run => run.manifest.runId));
  const runs = passed.map(record => {
    const { manifest } = record.run;
    assertPublishable(record.run, releases);
    if (registered.has(manifest.runId)) throw new Error('Run ID already exists.');
    if (manifest.contributor && manifest.contributor !== contributor) throw new Error('Run contributor does not match CLI handle.');
    const next = { ...manifest, contributor };
    const files = { ...record.files, 'manifest.json': JSON.stringify(next, null, 2) + '\n' };
    return { ...referenced(repo, files), files };
  });
  const manifests = new Map(runs.map(run => [run.run.manifest.runId, sha256(run.rawManifest)]));
  batch.attempts = batch.attempts.map(record => {
    if (record.runId === null) return record;
    const manifestSha256 = manifests.get(record.runId);
    return manifestSha256 ? { ...record, manifestSha256 } :
      { order: record.order, runId: null, manifestSha256: null, missingReason: 'not-passed' };
  });
  const report = batchFiles(repo, batch, runs.map(({ run }) => run));
  validateBatch(repo, report, runs, true);
  const target = batchFolder(batch);
  const pending = mkdtempSync(join(repo, '.submission-'));
  const stored: string[] = [];
  try {
    const additions = [...runs.map(({ run, files }) => ({ path: runFolder(run.manifest, contributor), files })), { path: target, files: report }];
    for (const { path, files } of additions) {
      const temporary = join(pending, path);
      mkdirSync(temporary, { recursive: true });
      for (const [name, contents] of Object.entries(files)) writeFileSync(join(temporary, name), contents, { flag: 'wx' });
    }
    for (const { path } of additions) {
      const output = join(repo, path);
      if (existsSync(output)) throw new Error('Submission destination already exists.');
      mkdirSync(join(output, '..'), { recursive: true });
      renameSync(join(pending, path), output);
      stored.push(output);
    }
    return target;
  } catch (error) {
    for (const path of stored) rmSync(path, { recursive: true, force: true });
    throw error;
  } finally {
    rmSync(pending, { recursive: true, force: true });
  }
}

function main() {
  const { values: flags } = parseArgs({ options: {
    run: { type: 'string' }, batch: { type: 'string' }, prepare: { type: 'string' }, base: { type: 'string' }, head: { type: 'string' },
    'pr-body': { type: 'string' }, 'head-repo': { type: 'string' }, 'head-sha': { type: 'string' }
  } });
  const repo = repositoryRoot;
  if (flags['pr-body']) {
    if (flags.run || flags.batch || flags.base || flags.head || flags.prepare) {
      throw new Error('Use --pr-body separately from validation or preparation.');
    }
    const fork = flags['head-repo'];
    const sha = flags['head-sha'];
    const registered = localRuns(repo);
    const path = resolve(flags['pr-body']);
    const files = readBatch(path);
    const manifest = parseBatch(files['manifest.json']);
    const expected = batchFolder(manifest);
    if (!manifest.contributor || resolve(repo, expected) !== path) throw new Error('Select a prepared submission batch directory.');
    const releases = releasedTaskVersions(repo);
    for (const run of registered.filter(run => run.manifest.batchId === manifest.batchId)) assertPublishable(run, releases);
    process.stdout.write(githubPrBody(files['pr-body.md'], expected, fork ?? '', sha ?? ''));
    return;
  }
  const candidateDirectory = flags.run && resolve(flags.run);
  const prepared = flags.prepare;
  if ([candidateDirectory, flags.batch, flags.base || flags.head].filter(Boolean).length > 1) throw new Error('Select one input source.');
  if (Boolean(flags.base) !== Boolean(flags.head)) throw new Error('Provide both base and head.');
  if (prepared && (!(candidateDirectory || flags.batch) || !handlePattern.test(prepared))) throw new Error('Prepare requires a local batch or legacy run and a lowercase GitHub handle.');
  const files = candidateDirectory && readArtifacts(candidateDirectory);
  const batch = flags.batch && localBatch(repo, resolve(flags.batch));
  const runs = batch ? batch.runs.map(({ run }) => run) : files ? [validateArtifacts(repo, files)] :
    flags.base && flags.head ? runsFromRef(repo, flags.base, flags.head) : localRuns(repo);
  for (const run of runs) verifyPatch(repo, run);

  if (prepared && batch) console.log('Prepared ' + prepareBatch(repo, batch, prepared));
  if (prepared && files) {
    const [run] = runs;
    if (run.manifest.batchId) throw new Error('Prepare this run with its batch using --batch.');
    assertPublishable(run, releasedTaskVersions(repo));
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
  console.log('Validated ' + runs.length + ' run(s).');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Validation failed.');
    process.exitCode = 1;
  }
}
