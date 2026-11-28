import { demo } from '../../specification/demo.ts';
import { openSnapshot } from '../../tooling/storage.ts';

export type StoredGroup = ReturnType<typeof demo>[number];

export function openRepository(path: string) {
  const snapshot = openSnapshot(path, demo);
  return {
    all: snapshot.read,
    find(id: string) {
      return snapshot.read().find(group => group.id === id);
    },
    insert(group: StoredGroup) {
      snapshot.save([...snapshot.read(), group]);
    },
    replace(group: StoredGroup) {
      snapshot.save(snapshot.read().map(current => current.id === group.id ? group : current));
    },
    reset() {
      const groups = demo();
      snapshot.save(groups);
      return groups;
    }
  };
}

export type Repository = ReturnType<typeof openRepository>;
