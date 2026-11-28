import { randomUUID } from 'node:crypto';
import { moneyLimit, type Expense } from '../../../specification/contract.ts';
import { HttpError } from '../../../tooling/http.ts';
import type { Route } from '../../../tooling/routing.ts';
import { requiredLabel, type Data } from '../data.ts';

export function addExpense(data: Data): Route {
  return {
    method: 'POST', path: '/groups/:groupId/expenses', status: 201, parseBody: true,
    handle({ groupId, body }) {
      const group = data.requireGroup(groupId);
      const memberIds = new Set(group.members.map(({ id }) => id));
      const { payerId, amount, participantIds: requested } = body;
      if (typeof payerId !== 'string' || !memberIds.has(payerId)) {
        throw new HttpError(400, 'Select a member of this group.');
      }
      if (!Array.isArray(requested) || !requested.length) throw new HttpError(400, 'Select participants.');
      const participantIds = requested.map((id: unknown) => {
        if (typeof id !== 'string' || !memberIds.has(id)) throw new HttpError(400, 'Select a member of this group.');
        return id;
      }).sort();
      if (new Set(participantIds).size < participantIds.length) throw new HttpError(400, 'Select each participant once.');
      if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount < 1 || amount > moneyLimit) {
        throw new HttpError(400, 'Enter a positive integer amount within the limit.');
      }
      if (group.expenses.reduce((total, expense) => total + expense.amount, amount) > moneyLimit) {
        throw new HttpError(409, 'Group amount limit reached.');
      }
      const whole = Math.trunc(amount / participantIds.length);
      const remainder = amount - whole * participantIds.length;
      const expense: Expense = {
        id: randomUUID(), createdAt: new Date().toISOString(), description: requiredLabel(body.description),
        payerId, participantIds, amount,
        shares: participantIds.map((memberId, index) => ({ memberId, amount: index < remainder ? whole + 1 : whole }))
      };
      data.update(groupId, { expenses: group.expenses.concat(expense) });
      return expense;
    }
  };
}
