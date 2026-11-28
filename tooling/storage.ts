import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function openSnapshot<T>(path: string, seed: () => T) {
  function write(value: T) {
    mkdirSync(dirname(path), { recursive: true });
    const temp = path + '.' + randomUUID();
    try {
      writeFileSync(temp, JSON.stringify(value), { flag: 'wx' });
      renameSync(temp, path);
    } finally {
      rmSync(temp, { force: true });
    }
  }
  let value: T;
  try {
    value = JSON.parse(readFileSync(path, 'utf8')) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    value = seed();
    write(value);
  }
  return {
    read: () => value,
    save(next: T) {
      write(next);
      value = next;
    }
  };
}

export function backendOptions(profile: string, port: number) {
  return {
    port: Number(process.env.PORT ?? port),
    data: resolve(process.env.ARCBENCH_DATA_DIR ?? '.data', profile + '.json')
  };
}
