import { randomUUID } from 'node:crypto';
import { demo } from '../../../specification/demo.ts';
import { openSnapshot } from '../../../tooling/storage.ts';
import type { IdentityPort, LedgerPort } from '../core/ports.ts';

export const localIdentity: IdentityPort = { id: randomUUID, now: () => new Date().toISOString() };

export function localLedger(path: string): LedgerPort {
  const disk = openSnapshot(path, demo);
  return {
    list: disk.read,
    load: id => disk.read().find(group => group.id === id),
    insert: group => disk.save(disk.read().concat(group)),
    update: group => disk.save(disk.read().map(entry => entry.id === group.id ? group : entry)),
    restoreDemo() {
      const entries = demo();
      disk.save(entries);
      return entries;
    }
  };
}
