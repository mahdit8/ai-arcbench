import { ok } from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { profiles } from '../../tooling/profiles.ts';
import { openBackend } from '../support/backend.ts';
import { acceptance, httpClient, taskIds } from './suite.ts';
import type { TaskId } from './suite.ts';

const { ARCBENCH_TEST_ROOT, ARCBENCH_TEST_PROFILE, ARCBENCH_TEST_TASK } = process.env;
ok(ARCBENCH_TEST_ROOT, 'Set candidate workspace explicitly.');
ok(profiles.some(({ id }) => id === ARCBENCH_TEST_PROFILE), 'Select a benchmark architecture.');
ok(taskIds.includes(ARCBENCH_TEST_TASK as TaskId), 'Select a benchmark task.');
const backend = await openBackend(resolve(ARCBENCH_TEST_ROOT), ARCBENCH_TEST_PROFILE!);

test(ARCBENCH_TEST_TASK!, { timeout: 20000 }, async t => {
  t.after(() => backend.close());
  await backend.restart();
  const checks = acceptance(ARCBENCH_TEST_TASK as TaskId, httpClient(backend.origin), backend.restart);
  for (const check of checks) await t.test(check.name, { timeout: 8000 }, check.run);
});
