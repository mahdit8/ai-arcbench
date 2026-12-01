import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { loadTask } from './task.ts';

const shared = ['specification/contract.ts', 'specification/demo.ts', 'tooling/http.ts', 'tooling/storage.ts', 'tooling/routing.ts'];

export function git(root: string, args: string[], input?: string) {
  return execFileSync('git', ['-c', 'core.hooksPath=/dev/null', ...args], {
    cwd: root, input, encoding: 'utf8', maxBuffer: 2_000_000,
    env: { PATH: process.env.PATH, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' },
    stdio: ['pipe', 'pipe', 'pipe']
  });
}

export function allowedPath(path: string, profile: string) {
  const prefix = 'architectures/' + profile + '/';
  return path.startsWith(prefix) &&
    /^(?:[a-zA-Z0-9][a-zA-Z0-9_.-]*\/)*[a-zA-Z0-9][a-zA-Z0-9_.-]*\.ts$/.test(path.slice(prefix.length));
}

export function rejectUnsafeTree(path: string, maxFiles = 250) {
  let files = 0;
  function visit(directory: string) {
    for (const item of readdirSync(directory, { withFileTypes: true })) {
      if (++files > maxFiles) throw new Error('Workspace exceeds its file limit.');
      if (item.name.startsWith('.')) throw new Error('Workspace contains hidden paths.');
      const target = join(directory, item.name);
      if (item.isDirectory()) visit(target);
      else if (!item.isFile() || statSync(target).size > 200_000 || statSync(target).nlink !== 1) {
        throw new Error('Workspace contains an unsupported file.');
      }
    }
  }
  visit(path);
}

export function workspace(sourceRepo: string, { baseline, workspacePatch }: Pick<ReturnType<typeof loadTask>, 'baseline' | 'workspacePatch'>, profile: string) {
  if (!/^[a-z][a-z-]+$/.test(profile) || !/^[0-9a-f]{40}$/.test(baseline)) throw new Error('Invalid workspace selection.');
  const directory = mkdtempSync(join(realpathSync(tmpdir()), 'arcbench-run-'));
  const root = join(directory, 'source');
  const metadata = join(directory, 'git');
  const localGit = (args: string[], input?: string) => git(root, ['--git-dir=' + metadata, '--work-tree=' + root, ...args], input);
  const applyPatch = (options: string[], patch: string) => localGit(['apply', ...options, '-'], patch);
  try {
    mkdirSync(root);
    const archive = execFileSync('git', ['archive', '--format=tar', baseline, '--', 'architectures/' + profile, ...shared], {
      cwd: sourceRepo, maxBuffer: 2_000_000, stdio: ['ignore', 'pipe', 'pipe']
    });
    execFileSync('tar', ['-xf', '-', '-C', root], { input: archive, stdio: ['pipe', 'ignore', 'pipe'] });
    rejectUnsafeTree(root);
    localGit(['init', '-q']);
    if (workspacePatch !== null) applyPatch(['--include=specification/contract.ts', '--whitespace=error-all'], workspacePatch);
    localGit(['add', '--all', '--', '.']);
    const first = localGit(['write-tree']).trim();
    return {
      root, applyPatch,
      capture() {
        rejectUnsafeTree(root);
        localGit(['add', '-f', '--all', '--', '.']);
        const paths = localGit(['diff', '--cached', '--name-only', '--no-renames', '-z', first]).split('\0').filter(Boolean);
        const allowed = paths.every(path => allowedPath(path, profile));
        if (!allowed) return { paths, allowed, patch: '', linesAdded: null, linesRemoved: null };
        const patch = localGit(['diff', '--cached', '--binary', '--no-renames', '--no-ext-diff', '--no-textconv', first]);
        let linesAdded = 0;
        let linesRemoved = 0;
        if (patch) {
          const counts = localGit(['diff', '--cached', '--numstat', '--no-renames', '-z', first]).split('\0').filter(Boolean);
          for (const row of counts) {
            const [added, removed] = row.split('\t');
            linesAdded += Number(added);
            linesRemoved += Number(removed);
          }
        }
        if (!Number.isFinite(linesAdded) || !Number.isFinite(linesRemoved)) {
          return { paths, allowed: false, patch: '', linesAdded: null, linesRemoved: null };
        }
        return { paths, allowed, patch, linesAdded, linesRemoved };
      },
      close() { rmSync(directory, { recursive: true, force: true }); }
    };
  } catch (error) {
    rmSync(directory, { recursive: true, force: true });
    throw error;
  }
}
