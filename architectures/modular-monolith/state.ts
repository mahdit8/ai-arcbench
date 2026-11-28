import { ModuleError } from './errors.ts';
import { demo } from '../../specification/demo.ts';
import { openSnapshot } from '../../tooling/storage.ts';

type SnapshotGroup = ReturnType<typeof demo>[number];

export function localState(path: string) {
  const snapshot = openSnapshot(path, demo);
  const missingGroup = () => new ModuleError(404, 'Group not found.');

  function read(id: string) {
    const group = snapshot.read().find(item => item.id === id);
    if (!group) throw missingGroup();
    return group;
  }

  function replace<K extends 'members' | 'expenses' | 'settlements'>(id: string, collection: K, entries: SnapshotGroup[K]) {
    snapshot.save(snapshot.read().map(group => group.id === id ? { ...group, [collection]: entries } : group));
  }

  function restore() {
    const groups = demo();
    snapshot.save(groups);
    return groups;
  }

  return {
    groups: {
      all: snapshot.read,
      read,
      reset: restore,
      insert: (group: SnapshotGroup) => snapshot.save([...snapshot.read(), group]),
      saveMembers: (id: string, entries: SnapshotGroup['members']) => replace(id, 'members', entries)
    },
    expenses: {
      read: (id: string) => read(id).expenses,
      save: (id: string, entries: SnapshotGroup['expenses']) => replace(id, 'expenses', entries)
    },
    settlements: {
      read: (id: string) => read(id).settlements,
      save: (id: string, entries: SnapshotGroup['settlements']) => replace(id, 'settlements', entries)
    }
  };
}

export type State = ReturnType<typeof localState>;
