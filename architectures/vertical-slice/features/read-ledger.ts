import type { Route } from '../../../tooling/routing.ts';
import { summary, type Data, type GroupRecord } from '../data.ts';

export function ledgerBalances(group: GroupRecord) {
  const amounts: Record<string, number> = Object.fromEntries(group.members.map(member => [member.id, 0]));
  for (const expense of group.expenses) {
    amounts[expense.payerId] += expense.amount;
    for (const split of expense.shares) amounts[split.memberId] -= split.amount;
  }
  for (const settlement of group.settlements) {
    amounts[settlement.fromId] += settlement.amount;
    amounts[settlement.toId] -= settlement.amount;
  }
  return amounts;
}

export function readLedger(data: Data): Route[] {
  return [
    { method: 'GET', path: '/groups', status: 200, handle: () => data.read().map(summary) },
    {
      method: 'GET', path: '/groups/:groupId', status: 200,
      handle({ groupId }) {
        const group = data.requireGroup(groupId);
        const amounts = ledgerBalances(group);
        return { ...group, balances: group.members.map(({ id }) => ({ memberId: id, amount: amounts[id] })) };
      }
    }
  ];
}
