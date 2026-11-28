import { randomUUID } from 'node:crypto';
import { moneyLimit, type Expense } from '../../../../specification/contract.ts';
import { ModuleError } from '../../errors.ts';
import type { State } from '../../state.ts';
import type { Groups } from '../groups/index.ts';

export function expensesModule(store: State['expenses'], groups: Pick<Groups, 'members'>) {
  return {
    history: store.read,
    record(groupId: string, input: Record<string, unknown>) {
      const members = new Set(groups.members(groupId).map(member => member.id));
      const history = store.read(groupId);
      const { payerId, participantIds: selection, amount } = input;
      if (typeof payerId !== 'string' || !members.has(payerId)) throw new ModuleError(400, 'Select a member of this group.');
      if (!Array.isArray(selection) || !selection.length) throw new ModuleError(400, 'Select participants.');
      const participantIds: string[] = [];
      for (const id of selection) {
        if (typeof id !== 'string' || !members.has(id)) throw new ModuleError(400, 'Select a member of this group.');
        participantIds.push(id);
      }
      if (new Set(participantIds).size !== participantIds.length) throw new ModuleError(400, 'Select each participant once.');
      participantIds.sort();

      if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0 || amount > moneyLimit) {
        throw new ModuleError(400, 'Enter a positive integer amount within the limit.');
      }
      if (history.reduce((sum, entry) => sum + entry.amount, amount) > moneyLimit) {
        throw new ModuleError(409, 'Group amount limit reached.');
      }
      const description = typeof input.description === 'string' ? input.description.trim() : '';
      if (!description || Array.from(description).length > 100) throw new ModuleError(400, 'Enter 1–100 characters.');

      let extra = amount % participantIds.length;
      const equalShare = (amount - extra) / participantIds.length;
      const shares = participantIds.map(memberId => ({ memberId, amount: equalShare + Number(extra-- > 0) }));
      const expense: Expense = { id: randomUUID(), createdAt: new Date().toISOString(), description, payerId, participantIds, amount, shares };
      store.save(groupId, [...history, expense]);
      return expense;
    }
  };
}

export type Expenses = ReturnType<typeof expensesModule>;
