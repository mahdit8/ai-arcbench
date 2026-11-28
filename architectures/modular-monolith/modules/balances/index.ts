import type { Expenses } from '../expenses/index.ts';
import type { Groups } from '../groups/index.ts';
import type { SettlementHistory } from '../settlements/index.ts';

export function balancesModule(groups: Pick<Groups, 'members'>, expenses: Pick<Expenses, 'history'>, settlements: SettlementHistory) {
  return {
    forGroup(id: string) {
      const balances = new Map(groups.members(id).map(member => [member.id, 0]));
      const post = (id: string, amount: number) => balances.set(id, balances.get(id)! + amount);
      for (const { payerId, amount, shares } of expenses.history(id)) {
        post(payerId, amount);
        for (const share of shares) post(share.memberId, -share.amount);
      }
      for (const { fromId, toId, amount } of settlements.history(id)) {
        post(fromId, amount);
        post(toId, -amount);
      }
      return [...balances].map(([memberId, amount]) => ({ memberId, amount }));
    }
  };
}
