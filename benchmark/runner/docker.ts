import { execute } from './process.ts';

export function mount(from: string, to: string, readOnly = true) {
  if (from.includes(',') || to.includes(',')) throw new Error('Container mount path contains a comma.');
  return ['--mount', 'type=bind,source=' + from + ',target=' + to + (readOnly ? ',readonly' : '')];
}

export async function dockerRun(name: string, args: string[], options: Parameters<typeof execute>[2]) {
  const result = await execute('docker', ['run', '--rm', '--pull=never', '--name', name,
    '--read-only', '--pids-limit', '128', '--memory', '768m', '--cpus', '1',
    '--security-opt', 'no-new-privileges', '--cap-drop', 'ALL',
    '--tmpfs', '/tmp:rw,nosuid,nodev,size=128m,mode=1777', ...args], options);
  if (result.error) {
    await execute('docker', ['rm', '--force', name], { timeoutMs: 5000 });
  }
  return result;
}

export async function requireImage(image: string) {
  if (!/^sha256:[a-f0-9]{64}$/.test(image)) throw new Error('Supply a local image ID in sha256 format.');
  const outcome = await execute('docker', ['image', 'inspect', '--format', '{{.Id}}', image], { timeoutMs: 5000 });
  if (outcome.code !== 0 || outcome.stdout.trim() !== image) throw new Error('Docker and the pinned local image are required.');
}
