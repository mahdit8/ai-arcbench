import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { endpoints, profiles } from './tooling/profiles.ts';

const children: ChildProcess[] = [];
let stopping = false;

function stop(code: number) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill();
}

function launch(file: string, port: string) {
  const child = spawn(process.execPath, [fileURLToPath(new URL(file, import.meta.url))], {
    env: { ...process.env, PORT: port },
    stdio: 'inherit'
  });
  children.push(child);
  child.once('error', error => {
    console.error(error);
    stop(1);
  });
  child.once('exit', (code, signal) => {
    if (!stopping) {
      console.error(file + ' exited unexpectedly (' + (code ?? signal) + ').');
      stop(1);
    }
  });
}

async function ready(url: string) {
  for (let attempt = 0; !stopping && attempt < 60; attempt++) {
    try {
      const result = await fetch(url, { signal: AbortSignal.timeout(200) });
      await result.arrayBuffer();
      if (result.ok) return;
    } catch {
      // Wait for the server to listen.
    }
    await delay(100);
  }
  throw new Error('Readiness check failed for ' + url);
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => stop(0));

const backends = endpoints();
const webPort = process.env.WEB_PORT ?? '4310';
const webUrl = 'http://127.0.0.1:' + webPort;
try {
  const ports = [...backends.map(backend => new URL(backend.url).port), webPort].map(Number);
  if (ports.some(port => !Number.isInteger(port) || port < 1 || port > 65535) || new Set(ports).size !== ports.length) {
    throw new Error('Choose distinct port numbers between 1 and 65535.');
  }
  for (const profile of profiles) {
    launch('./architectures/' + profile.id + '/server.ts', process.env[profile.portVariable] ?? String(profile.port));
  }
  await Promise.all(backends.map(backend => ready(backend.url + '/health')));
  if (!stopping) {
    launch('./apps/web/server.ts', webPort);
    await ready(webUrl + '/');
  }
  if (!stopping) {
    console.log('SplitBill: ' + webUrl);
    for (const backend of backends) console.log(backend.label + ': ' + backend.url);
  }
} catch (error) {
  if (!stopping) console.error(error);
  stop(1);
}
