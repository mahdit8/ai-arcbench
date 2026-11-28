import type { Expense, Group, GroupDetail, Member, Settlement } from '../../../specification/contract.ts';

export type StoredGroup = Omit<GroupDetail, 'balances'>;
type Fields = Record<string, unknown>;

export interface SplitBillPort {
  groups(): Group[];
  group(id: string): GroupDetail;
  create(fields: Fields): Group;
  enroll(id: string, fields: Fields): Member;
  charge(id: string, fields: Fields): Expense;
  settle(id: string, fields: Fields): Settlement;
  restoreDemo(): Group[];
}

export interface LedgerPort {
  list(): StoredGroup[];
  load(groupId: string): StoredGroup | undefined;
  insert(group: StoredGroup): void;
  update(group: StoredGroup): void;
  restoreDemo(): StoredGroup[];
}

export interface IdentityPort {
  id(): string;
  now(): string;
}
