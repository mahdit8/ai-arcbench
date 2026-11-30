import { deepEqual, equal, match, ok, rejects } from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { profiles } from '../../tooling/profiles.ts';
import type { Group } from '../../specification/contract.ts';

test('root startup serves every backend through the web UI and shuts them down', { timeout: 20000 }, async t => {
  const reservations = Array.from({ length: profiles.length + 1 }, () => createServer().listen(0, '127.0.0.1'));
  let ports: number[];
  try {
    await Promise.all(reservations.map(server => once(server, 'listening')));
    ports = reservations.map(server => {
      const address = server.address();
      if (address === null || typeof address === 'string') throw new Error('No TCP port allocated.');
      return address.port;
    });
  } finally {
    await Promise.all(reservations.map(server => new Promise<void>(resolve => server.close(() => resolve()))));
  }

  const [webPort, ...backendPorts] = ports;
  const origin = 'http://127.0.0.1:' + webPort;
  const dataDir = await mkdtemp(join(tmpdir(), 'arcbench-startup-'));
  const env = { ...process.env, ARCBENCH_DATA_DIR: dataDir, WEB_PORT: String(webPort) };
  for (const [index, profile] of profiles.entries()) {
    Object.assign(env, { [profile.portVariable]: String(backendPorts[index]) });
  }
  const child = spawn(process.execPath, ['start.ts'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  const exited = once(child, 'exit');
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await exited;
    await rm(dataDir, { recursive: true, force: true });
  });

  for (let retry = 0; retry < 100 && child.exitCode === null && !stdout.includes(origin); retry++) await delay(50);
  ok(stdout.includes(origin), stdout + stderr);

  async function get(path: string) {
    const response = await fetch(origin + path);
    equal(response.status, 200, path);
    return response;
  }

  ok((await (await get('/')).text()).includes('SplitBill'));
  const guide = await get('/benchmark-workflow.html');
  match(guide.headers.get('content-type') ?? '', /^text\/html/);
  match(await guide.text(), /id="task"[\s\S]*src="benchmark-workflow\.svg"/);
  const diagram = await get('/benchmark-workflow.svg');
  match(diagram.headers.get('content-type') ?? '', /^image\/svg\+xml/);
  await diagram.arrayBuffer();
  deepEqual(await (await get('/api/profiles')).json(), profiles.map(({ id, label }) => ({ id, label })));
  await Promise.all(profiles.map(async ({ id }) => {
    deepEqual(await (await get('/api/' + id + '/health')).json(), { status: 'ok', architecture: id });
  }));

  const first = '/api/' + profiles[0].id + '/groups';
  const created = await fetch(origin + first, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Isolated', currency: 'JPY' })
  });
  equal(created.status, 201);
  equal((await created.json()).name, 'Isolated');
  await Promise.all(profiles.map(async ({ id }, index) => {
    const groups: Group[] = await (await get('/api/' + id + '/groups')).json();
    deepEqual(groups.map(group => group.name), index === 0 ? ['Japan Trip', 'Isolated'] : ['Japan Trip']);
  }));

  child.kill('SIGTERM');
  deepEqual(await exited, [0, null]);
  await Promise.all(ports.map(port => rejects(fetch('http://127.0.0.1:' + port + '/'))));
});
