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

export async function evaluate(repo: string, target: string, profile: string, task: TaskId) {
  const result = skipped();
  const evidence = {} as Record<Suite, SuiteEvidence>;
  for (const key of Object.keys(testPaths) as Suite[]) {
    const invocation = await execute(process.execPath, ['--test', testPaths[key]], {
      cwd: repo, timeoutMs: 30000,
      env: { PATH: process.env.PATH, TMPDIR: process.env.TMPDIR, ARCBENCH_TEST_ROOT: target,
        ARCBENCH_TEST_PROFILE: profile, ARCBENCH_TEST_TASK: task }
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
}
