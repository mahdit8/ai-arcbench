import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { taskIds, type TaskId } from '../../tests/acceptance/suite.ts';

export const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

export function loadTask(root: string, id: string) {
  if (!taskIds.includes(id as TaskId)) throw new Error('Unknown task ID.');
  const directory = join(root, 'tasks', id);
  const text = readFileSync(join(directory, 'task.json'), 'utf8');
  const task = JSON.parse(text);
  if (task.id !== id || typeof task.title !== 'string' || task.title.length > 100 || task.status !== 'frozen' || !/^\d+\.\d+\.\d+$/.test(task.version) ||
      !/^[0-9a-f]{40}$/.test(task.baselineCommit) || !Number.isInteger(task.timeoutSeconds) ||
      task.timeoutSeconds < 1 || task.timeoutSeconds > 1800 ||
      JSON.stringify(task.allowedChanges) !== '["architectures/{target}/**/*.ts"]' ||
      task.prompt !== 'prompt.md' || task.evaluator !== 'tests/acceptance/task.test.ts') {
    throw new Error('Task manifest does not match the supported frozen contract.');
  }

  const prompt = readFileSync(join(directory, 'prompt.md'), 'utf8');
  return {
    id: id as TaskId, title: task.title as string, version: task.version as string, baseline: task.baselineCommit as string,
    timeoutMs: task.timeoutSeconds * 1000 as number, prompt, promptHash: sha256(prompt)
  };
}
