import { randomUUID } from 'node:crypto';
import type { Group } from '../../../../specification/contract.ts';
import { ModuleError } from '../../errors.ts';
import type { State } from '../../state.ts';

function displayName(value: unknown) {
  if (typeof value !== 'string' || !value.trim() || Array.from(value.trim()).length > 100) {
    throw new ModuleError(400, 'Enter 1–100 characters.');
  }
  return value.trim();
}

function header({ id, name, currency, createdAt }: Group) {
  return { id, name, currency, createdAt };
}

export function groupsModule(store: State['groups']) {
  return {
    list: () => store.all().map(header),
    info: (id: string) => header(store.read(id)),
    members: (id: string) => store.read(id).members,
    reset: () => store.reset().map(header),
    create(input: Record<string, unknown>) {
      const currency = input.currency;
      if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
        throw new ModuleError(400, 'Enter a three-letter uppercase currency code.');
      }
      const group = { id: randomUUID(), name: displayName(input.name), currency, createdAt: new Date().toISOString() };
      store.insert({ ...group, members: [], settlements: [], expenses: [] });
      return group;
    },
    addMember(id: string, input: Record<string, unknown>) {
      const members = store.read(id).members;
      const member = { id: randomUUID(), name: displayName(input.name) };
      store.saveMembers(id, [...members, member]);
      return member;
    }
  };
}

export type Groups = ReturnType<typeof groupsModule>;
