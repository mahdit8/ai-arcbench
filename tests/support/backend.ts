import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { chown, mkdtemp, realpath, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export async function openBackend(root: string, profile: string) {
  const reservation = createServer().listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const address = reservation.address();
  if (!address || typeof address === 'string') throw new Error('No loopback port allocated.');
  await new Promise<void>((done, reject) => reservation.close(error => error ? reject(error) : done()));

  const directory = await mkdtemp(join(await realpath(tmpdir()), 'arcbench-evaluator-'));
  const uid = process.env.ARCBENCH_EVALUATOR_UID === '10001' ? 10001 : undefined;
  if (uid !== undefined) await chown(directory, uid, uid);
  const port = address.port;
  const origin = 'http://127.0.0.1:' + port;
  const entry = resolve(root, 'architectures', profile, 'server.ts');
  let processHandle: ChildProcess | undefined;

  async function stop() {
    if (!processHandle || processHandle.exitCode !== null || processHandle.signalCode !== null || !processHandle.pid) return;
    const exited = once(processHandle, 'exit');
    processHandle.kill('SIGKILL');
    await exited;
  }

  async function restart() {
    await stop();
    processHandle = spawn(process.execPath, [
      '--permission', '--allow-fs-read=' + root.replace(/\/?$/, '/'),
      '--allow-fs-read=' + directory, '--allow-fs-write=' + directory, entry
    ], {
      cwd: root, uid, gid: uid, env: { PORT: String(port), ARCBENCH_DATA_DIR: directory },
      stdio: ['ignore', 'ignore', 'ignore']
    });
    let started = false;
    processHandle.once('spawn', () => { started = true; });
    let couldNotSpawn = false;
    processHandle.once('error', () => { couldNotSpawn = true; });
    for (let attempt = 0; attempt < 80 && processHandle.exitCode === null && !couldNotSpawn; attempt++) {
      try {
        const response = await fetch(origin + '/health', { signal: AbortSignal.timeout(150) });
        const health = await response.json();
        if (started && response.ok && health.status === 'ok' && health.architecture === profile) return;
      } catch {
        // The process may still be starting.
      }
      await delay(50);
    }
    throw new Error('Candidate did not return the expected health response.');
  }

  return {
    origin, restart,
    async close() {
      await stop();
      await rm(directory, { recursive: true, force: true });
    }
  };
}
