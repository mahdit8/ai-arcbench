import { moneyLimit, type Expense, type Group, type GroupDetail, type Settlement } from '../../../specification/contract.ts';

export type Ledger = Omit<GroupDetail, 'balances'>;

export class RuleError extends Error {
  readonly kind: 'invalid' | 'missing' | 'conflict';

  constructor(kind: RuleError['kind'], message: string) {
    super(message);
    this.kind = kind;
  }
}

export function groupSummary(group: Ledger): Group {
  const { id, name, currency, createdAt } = group;
  return { id, name, currency, createdAt };
}

export function label(value: unknown) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name.length || Array.from(name).length > 100) throw new RuleError('invalid', 'Enter 1–100 characters.');
  return name;
}

export function currencyCode(value: unknown) {
  if (typeof value !== 'string' || !/^[A-Z]{3}$/.test(value)) {
    throw new RuleError('invalid', 'Enter a three-letter uppercase currency code.');
  }
  return value;
}

function groupMember(ledger: Ledger, id: unknown) {
  const member = ledger.members.find(member => member.id === id);
  if (!member) throw new RuleError('invalid', 'Select a member of this group.');
  return member.id;
}

function amountWithRoom(input: unknown, previous: readonly { amount: number }[]) {
  if (typeof input !== 'number' || !Number.isSafeInteger(input) || input < 1 || input > moneyLimit) {
    throw new RuleError('invalid', 'Enter a positive integer amount within the limit.');
  }
  if (previous.reduce((sum, entry) => sum + entry.amount, input) > moneyLimit) {
    throw new RuleError('conflict', 'Group amount limit reached.');
  }
  return input;
}

export function balancesFor(ledger: Ledger) {
  const amounts = new Map(ledger.members.map(({ id }) => [id, 0]));
  const record = (id: string, amount: number) => amounts.set(id, amounts.get(id)! + amount);
  for (const expense of ledger.expenses) {
    record(expense.payerId, expense.amount);
    for (const share of expense.shares) record(share.memberId, -share.amount);
  }
  for (const settlement of ledger.settlements) {
    record(settlement.fromId, settlement.amount);
    record(settlement.toId, -settlement.amount);
  }
  return amounts;
}

export function defineExpense(ledger: Ledger, input: Record<string, unknown>, identity: Pick<Expense, 'id' | 'createdAt'>): Expense {
  const payerId = groupMember(ledger, input.payerId);
  if (!Array.isArray(input.participantIds) || !input.participantIds.length) {
    throw new RuleError('invalid', 'Select participants.');
  }
  const participantIds = input.participantIds.map(id => groupMember(ledger, id)).sort();
  if (participantIds.some((id, index) => participantIds[index - 1] === id)) {
    throw new RuleError('invalid', 'Select each participant once.');
  }
  const amount = amountWithRoom(input.amount, ledger.expenses);
  const size = participantIds.length;
  return {
    ...identity, description: label(input.description), payerId, participantIds, amount,
    shares: participantIds.map((memberId, index) => ({
      memberId, amount: Math.floor((amount + size - 1 - index) / size)
    }))
  };
}

export function defineSettlement(ledger: Ledger, input: Record<string, unknown>, identity: Pick<Settlement, 'id' | 'createdAt'>): Settlement {
  const fromId = groupMember(ledger, input.fromId);
  const toId = groupMember(ledger, input.toId);
  if (fromId === toId) throw new RuleError('invalid', 'Select two different members.');
  const amount = amountWithRoom(input.amount, ledger.settlements);
  const balances = balancesFor(ledger);
  if (balances.get(fromId)! + amount > 0 || balances.get(toId)! - amount < 0) {
    throw new RuleError('conflict', 'Settlement exceeds outstanding balances.');
  }
  return { ...identity, fromId, toId, amount };
}
