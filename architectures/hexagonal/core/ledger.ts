import { moneyLimit, type Balance } from '../../../specification/contract.ts';
import type { StoredGroup } from './ports.ts';

export class Rejection extends Error {
  readonly reason: 'invalid' | 'missing' | 'conflict';

  constructor(reason: Rejection['reason'], message: string) {
    super(message);
    this.reason = reason;
  }
}

export function recordName(value: unknown) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name || [...name].length > 100) throw new Rejection('invalid', 'Enter 1–100 characters.');
  return name;
}

export function requireIds(group: StoredGroup, ids: unknown[]) {
  const members = new Set(group.members.map(member => member.id));
  return ids.map(id => {
    if (typeof id !== 'string' || !members.has(id)) throw new Rejection('invalid', 'Select a member of this group.');
    return id;
  });
}

export function recordingAmount(value: unknown, recorded: readonly { amount: number }[]) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > moneyLimit) {
    throw new Rejection('invalid', 'Enter a positive integer amount within the limit.');
  }
  const total = recorded.reduce((sum, entry) => sum + entry.amount, 0);
  if (total > moneyLimit - value) throw new Rejection('conflict', 'Group amount limit reached.');
  return value;
}

export function balances(group: StoredGroup): Balance[] {
  const result = group.members.map(({ id }) => ({ memberId: id, amount: 0 }));
  const byMember = new Map(result.map(balance => [balance.memberId, balance]));
  for (const expense of group.expenses) {
    byMember.get(expense.payerId)!.amount += expense.amount;
    for (const share of expense.shares) byMember.get(share.memberId)!.amount -= share.amount;
  }
  for (const settlement of group.settlements) {
    byMember.get(settlement.fromId)!.amount += settlement.amount;
    byMember.get(settlement.toId)!.amount -= settlement.amount;
  }
  return result;
}
