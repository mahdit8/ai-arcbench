import { demo } from '../../specification/demo.ts';
import { HttpError } from '../../tooling/http.ts';
import { openSnapshot } from '../../tooling/storage.ts';

export type GroupRecord = ReturnType<typeof demo>[number];

export function openData(path: string) {
  const snapshot = openSnapshot(path, demo);
  return {
    read: snapshot.read,
    save: snapshot.save,
    requireGroup(id: string) {
      const group = snapshot.read().find(group => group.id === id);
      if (!group) throw new HttpError(404, 'Group not found.');
      return group;
    },
    update(id: string, changes: Partial<Pick<GroupRecord, 'members' | 'expenses' | 'settlements'>>) {
      snapshot.save(snapshot.read().map(group => group.id === id ? { ...group, ...changes } : group));
    }
  };
}

export type Data = ReturnType<typeof openData>;

export function summary({ id, name, currency, createdAt }: GroupRecord) {
  return { id, name, currency, createdAt };
}

export function requiredLabel(value: unknown) {
  if (typeof value === 'string') {
    const label = value.trim();
    if (label && Array.from(label).length <= 100) return label;
  }
  throw new HttpError(400, 'Enter 1–100 characters.');
}
