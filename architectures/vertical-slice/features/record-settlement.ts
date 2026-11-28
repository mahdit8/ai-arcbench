import { randomUUID } from 'node:crypto';
import { moneyLimit } from '../../../specification/contract.ts';
import { HttpError } from '../../../tooling/http.ts';
import type { Route } from '../../../tooling/routing.ts';
import type { Data } from '../data.ts';
import { ledgerBalances } from './read-ledger.ts';

export function recordSettlement(data: Data): Route {
  return {
    method: 'POST', path: '/groups/:groupId/settlements', status: 201, parseBody: true,
    handle({ groupId, body }) {
      const group = data.requireGroup(groupId);
      const { fromId, toId, amount } = body;
      const ids = group.members.map(({ id }) => id);
      if (typeof fromId !== 'string' || typeof toId !== 'string' || !ids.includes(fromId) || !ids.includes(toId)) {
        throw new HttpError(400, 'Select a member of this group.');
      }
      if (fromId === toId) throw new HttpError(400, 'Select two different members.');
      if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount < 1 || amount > moneyLimit) {
        throw new HttpError(400, 'Enter a positive integer amount within the limit.');
      }
      if (group.settlements.reduce((total, payment) => total + payment.amount, amount) > moneyLimit) {
        throw new HttpError(409, 'Group amount limit reached.');
      }
      const net = ledgerBalances(group);
      if (net[fromId] > -amount || net[toId] < amount) {
        throw new HttpError(409, 'Settlement exceeds outstanding balances.');
      }
      const payment = { id: randomUUID(), createdAt: new Date().toISOString(), fromId, toId, amount };
      data.update(groupId, { settlements: group.settlements.concat(payment) });
      return payment;
    }
  };
}
