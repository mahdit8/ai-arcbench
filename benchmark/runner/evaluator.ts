import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { dockerRun, mount } from './docker.ts';
import { execute } from './process.ts';
import type { SuiteEvidence } from '../schemas/run.ts';
import type { TaskId } from '../../tests/acceptance/suite.ts';

export const testPaths = {
  acceptance: 'tests/acceptance/task.test.ts',
  baseline: 'tests/baseline/contract.test.ts',
  architecture: 'tests/architecture/dependencies.test.ts'
} as const;

type Suite = keyof typeof testPaths;
export type Evaluation = Record<Suite, 'passed' | 'failed' | 'error' | 'skipped'>;

export function skipped(): Evaluation {
  return { acceptance: 'skipped', baseline: 'skipped', architecture: 'skipped' };
}

export async function evaluate(repo: string, target: string, profile: string, task: TaskId, runId: string, image?: string) {
  const result = skipped();
  const evidence = {} as Record<Suite, SuiteEvidence>;
  const trusted = image ? mkdtempSync(join(tmpdir(), 'arcbench-trusted-')) : repo;
  try {
    if (image) {
      const paths = [
        ...Object.values(testPaths), 'tests/acceptance/suite.ts', 'tests/support/backend.ts',
        'specification/contract.ts', 'tooling/profiles.ts', 'node_modules/typescript'
      ];
      for (const path of paths) {
        const output = join(trusted, path);
        mkdirSync(join(output, '..'), { recursive: true });
        cpSync(join(repo, path), output, { recursive: true });
      }
    }

    for (const key of Object.keys(testPaths) as Suite[]) {
      const file = testPaths[key];
      const invocation = image
        ? await dockerRun('arcbench-eval-' + runId + '-' + key, [
          '--network', 'none', '--user', '0:0', '--cap-add', 'SETUID', '--cap-add', 'SETGID', '--cap-add', 'CHOWN', '--cap-add', 'KILL', '--cap-add', 'DAC_OVERRIDE',
          '--workdir', '/root/evaluator', ...mount(trusted, '/root/evaluator'),
          ...mount(target, '/candidate'),
          '-e', 'ARCBENCH_TEST_ROOT=/candidate', '-e', 'ARCBENCH_EVALUATOR_UID=10001',
          '-e', 'ARCBENCH_TEST_PROFILE=' + profile, '-e', 'ARCBENCH_TEST_TASK=' + task,
          '--entrypoint', 'node', image, '--test', file
        ], { timeoutMs: 30000 })
        : await execute(process.execPath, ['--test', file], {
          cwd: repo, timeoutMs: 30000,
          env: { PATH: process.env.PATH, ARCBENCH_TEST_ROOT: target, ARCBENCH_TEST_PROFILE: profile, ARCBENCH_TEST_TASK: task }
        });
      const count = (kind: string) => {
        const match = new RegExp('^# ' + kind + ' (\\d+)$', 'm').exec(invocation.stdout);
        return match ? Number(match[1]) : null;
      };
      const tests = count('tests');
      result[key] = invocation.error || !tests ? 'error' : invocation.code === 0 ? 'passed' : 'failed';
      evidence[key] = { tests, passed: count('pass'), failed: count('fail'), exitCode: invocation.code };
    }
    return { ...result, evidence };
  } finally {
    if (image) rmSync(trusted, { recursive: true, force: true });
  }
}
