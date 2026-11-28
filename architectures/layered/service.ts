import { randomUUID } from 'node:crypto';
import { moneyLimit, type Expense, type Settlement } from '../../specification/contract.ts';
import type { Repository, StoredGroup } from './repository.ts';

export class ServiceError extends Error {
  readonly kind: 'input' | 'missing' | 'conflict';
  constructor(kind: ServiceError['kind'], message: string) {
    super(message);
    this.kind = kind;
  }
}

function summary(group: StoredGroup) {
  return { id: group.id, name: group.name, currency: group.currency, createdAt: group.createdAt };
}

function requiredText(input: unknown) {
  if (typeof input !== 'string') throw new ServiceError('input', 'Enter 1–100 characters.');
  const value = input.trim();
  if ([...value].length > 100 || !value) throw new ServiceError('input', 'Enter 1–100 characters.');
  return value;
}

function requireMember(group: StoredGroup, id: unknown) {
  if (typeof id !== 'string' || !group.members.some(member => member.id === id)) {
    throw new ServiceError('input', 'Select a member of this group.');
  }
  return id;
}

function positiveAmount(value: unknown, ledger: readonly { amount: number }[]) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0 || value > moneyLimit) {
    throw new ServiceError('input', 'Enter a positive integer amount within the limit.');
  }
  let available = moneyLimit;
  for (const entry of ledger) available -= entry.amount;
  if (value > available) throw new ServiceError('conflict', 'Group amount limit reached.');
  return value;
}

function ledgerBalances(group: StoredGroup) {
  const ledger = new Map<string, number>();
  for (const { id } of group.members) ledger.set(id, 0);
  const add = (id: string, amount: number) => ledger.set(id, ledger.get(id)! + amount);
  for (const { payerId, amount, shares } of group.expenses) {
    add(payerId, amount);
    for (const allocation of shares) add(allocation.memberId, -allocation.amount);
  }
  for (const payment of group.settlements) {
    add(payment.fromId, payment.amount);
    add(payment.toId, -payment.amount);
  }
  return ledger;
}

export function createService(repository: Repository) {
  function load(id: string) {
    const group = repository.find(id);
    if (!group) throw new ServiceError('missing', 'Group not found.');
    return group;
  }

  return {
    groups: () => repository.all().map(summary),
    reset: () => repository.reset().map(summary),
    createGroup(input: Record<string, unknown>) {
      const currency = input.currency;
      if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
        throw new ServiceError('input', 'Enter a three-letter uppercase currency code.');
      }
      const group: StoredGroup = {
        id: randomUUID(), name: requiredText(input.name), currency, createdAt: new Date().toISOString(),
        members: [], expenses: [], settlements: []
      };
      repository.insert(group);
      return summary(group);
    },
    group(id: string) {
      const group = load(id);
      return { ...group, balances: [...ledgerBalances(group)].map(([memberId, amount]) => ({ memberId, amount })) };
    },
    addMember(id: string, input: Record<string, unknown>) {
      const group = load(id);
      const member = { id: randomUUID(), name: requiredText(input.name) };
      repository.replace({ ...group, members: [...group.members, member] });
      return member;
    },
    addExpense(id: string, input: Record<string, unknown>) {
      const group = load(id);
      const payerId = requireMember(group, input.payerId);
      const requested = input.participantIds;
      if (!Array.isArray(requested) || requested.length === 0) throw new ServiceError('input', 'Select participants.');
      const participants = new Set<string>();
      for (const candidate of requested) {
        const member = requireMember(group, candidate);
        if (participants.has(member)) throw new ServiceError('input', 'Select each participant once.');
        participants.add(member);
      }
      const participantIds = [...participants].sort();
      const amount = positiveAmount(input.amount, group.expenses);
      let remainder = amount % participantIds.length;
      const quotient = (amount - remainder) / participantIds.length;
      const expense: Expense = {
        id: randomUUID(), createdAt: new Date().toISOString(), description: requiredText(input.description),
        amount, payerId, participantIds,
        shares: participantIds.map(memberId => {
          const extra = remainder > 0 ? 1 : 0;
          remainder -= extra;
          return { memberId, amount: quotient + extra };
        })
      };
      repository.replace({ ...group, expenses: [...group.expenses, expense] });
      return expense;
    },
    addSettlement(id: string, input: Record<string, unknown>) {
      const group = load(id);
      const fromId = requireMember(group, input.fromId);
      const toId = requireMember(group, input.toId);
      if (fromId === toId) throw new ServiceError('input', 'Select two different members.');
      const amount = positiveAmount(input.amount, group.settlements);
      const balances = ledgerBalances(group);
      const available = Math.min(-balances.get(fromId)!, balances.get(toId)!);
      if (amount > available) throw new ServiceError('conflict', 'Settlement exceeds outstanding balances.');
      const settlement: Settlement = { id: randomUUID(), createdAt: new Date().toISOString(), fromId, toId, amount };
      repository.replace({ ...group, settlements: [...group.settlements, settlement] });
      return settlement;
    }
  };
}
