import { demo } from '../../../specification/demo.ts';
import { openSnapshot } from '../../../tooling/storage.ts';
import type { GroupGateway } from '../use-cases/split-bill.ts';

export function snapshotGateway(path: string): GroupGateway {
  const snapshot = openSnapshot(path, demo);
  return {
    list: snapshot.read,
    save: snapshot.save,
    restoreDemo() {
      const groups = demo();
      snapshot.save(groups);
      return groups;
    }
  };
}
