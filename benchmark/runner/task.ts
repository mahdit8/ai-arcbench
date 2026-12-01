import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { taskIds, type TaskId } from '../../tests/acceptance/suite.ts';

export const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

export const originalTaskVersion = '0.1.0';
const contractInputVersion = '0.3.0';
export const latestTaskVersion = contractInputVersion;
const taskVersions = [originalTaskVersion, '0.2.0', contractInputVersion] as const;
export type TaskVersion = typeof taskVersions[number];

export function loadTask(root: string, id: string, requestedVersion: string = originalTaskVersion) {
  if (!taskIds.includes(id as TaskId)) throw new Error('Unknown task ID.');
  const version = taskVersions.find(candidate => candidate === requestedVersion);
  if (!version) throw new Error('Unknown task version. Supported versions: ' + taskVersions.join(', ') + '.');
  const directory = join(root, 'tasks', id);
  const text = readFileSync(join(directory, 'task.json'), 'utf8');
  const task = JSON.parse(text);
  if (task.id !== id || typeof task.title !== 'string' || task.title.length > 100 || task.status !== 'frozen' || task.version !== originalTaskVersion ||
      !/^[0-9a-f]{40}$/.test(task.baselineCommit) || !Number.isInteger(task.timeoutSeconds) ||
      task.timeoutSeconds < 1 || task.timeoutSeconds > 1800 ||
      JSON.stringify(task.allowedChanges) !== '["architectures/{target}/**/*.ts"]' ||
      task.prompt !== 'prompt.md' || task.evaluator !== 'tests/acceptance/task.test.ts') {
    throw new Error('Task manifest does not match the supported frozen contract.');
  }

  const promptDirectory = version === originalTaskVersion ? directory : join(directory, 'versions', version);
  const prompt = readFileSync(join(promptDirectory, 'prompt.md'), 'utf8');
  const workspacePatch = id === 'T001' && version === contractInputVersion
    ? readFileSync(join(promptDirectory, 'contract.patch'), 'utf8') : null;
  return {
    id: id as TaskId, title: task.title as string, version, baseline: task.baselineCommit as string,
    timeoutMs: task.timeoutSeconds * 1000 as number, prompt, promptHash: sha256(prompt),
    workspacePatch, workspaceInputSha256: workspacePatch === null ? undefined : sha256(workspacePatch)
  };
}
