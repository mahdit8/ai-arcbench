import { randomUUID } from 'node:crypto';
import { moneyLimit, type Balance, type Settlement } from '../../../../specification/contract.ts';
import { ModuleError } from '../../errors.ts';
import type { State } from '../../state.ts';

export interface SettlementHistory {
  history(groupId: string): Settlement[];
}

export interface GroupBalances {
  forGroup(groupId: string): Balance[];
}

export function settlementHistory(store: State['settlements']): SettlementHistory {
  return { history: store.read };
}

export function settlementWriter(store: State['settlements'], balances: GroupBalances) {
  return {
    record(groupId: string, input: Record<string, unknown>) {
      const balanceById = new Map(balances.forGroup(groupId).map(entry => [entry.memberId, entry.amount]));
      const { fromId, toId, amount } = input;
      if (typeof fromId !== 'string' || typeof toId !== 'string' || !balanceById.has(fromId) || !balanceById.has(toId)) {
        throw new ModuleError(400, 'Select a member of this group.');
      }
      if (fromId === toId) throw new ModuleError(400, 'Select two different members.');
      if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0 || amount > moneyLimit) {
        throw new ModuleError(400, 'Enter a positive integer amount within the limit.');
      }
      const history = store.read(groupId);
      if (history.reduce((sum, entry) => sum + entry.amount, amount) > moneyLimit) {
        throw new ModuleError(409, 'Group amount limit reached.');
      }
      const debtor = balanceById.get(fromId)!;
      const creditor = balanceById.get(toId)!;
      if (Math.min(-debtor, creditor) < amount) throw new ModuleError(409, 'Settlement exceeds outstanding balances.');

      const entry: Settlement = { id: randomUUID(), createdAt: new Date().toISOString(), fromId, toId, amount };
      store.save(groupId, history.concat(entry));
      return entry;
    }
  };
}
