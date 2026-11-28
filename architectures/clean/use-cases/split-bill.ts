import { balancesFor, currencyCode, defineExpense, defineSettlement, groupSummary, label, RuleError, type Ledger } from '../entities/group.ts';

export interface GroupGateway {
  list(): Ledger[];
  save(groups: Ledger[]): void;
  restoreDemo(): Ledger[];
}

export function splitBill(gateway: GroupGateway, nextId: () => string, timestamp: () => string) {
  const identity = () => ({ id: nextId(), createdAt: timestamp() });

  function select(id: string) {
    const group = gateway.list().find(candidate => candidate.id === id);
    if (!group) throw new RuleError('missing', 'Group not found.');
    return group;
  }

  function replace(group: Ledger) {
    gateway.save(gateway.list().map(candidate => candidate.id === group.id ? group : candidate));
  }

  return {
    listGroups: () => gateway.list().map(groupSummary),
    reset: () => gateway.restoreDemo().map(groupSummary),
    getGroup(id: string) {
      const group = select(id);
      return {
        ...group,
        balances: [...balancesFor(group)].map(([memberId, amount]) => ({ memberId, amount }))
      };
    },
    createGroup(input: Record<string, unknown>) {
      const group: Ledger = {
        ...identity(), currency: currencyCode(input.currency), name: label(input.name),
        members: [], expenses: [], settlements: []
      };
      gateway.save([...gateway.list(), group]);
      return groupSummary(group);
    },
    addMember(id: string, input: Record<string, unknown>) {
      const group = select(id);
      const member = { id: nextId(), name: label(input.name) };
      replace({ ...group, members: [...group.members, member] });
      return member;
    },
    addExpense(id: string, input: Record<string, unknown>) {
      const group = select(id);
      const expense = defineExpense(group, input, identity());
      replace({ ...group, expenses: [...group.expenses, expense] });
      return expense;
    },
    addSettlement(id: string, input: Record<string, unknown>) {
      const group = select(id);
      const settlement = defineSettlement(group, input, identity());
      replace({ ...group, settlements: [...group.settlements, settlement] });
      return settlement;
    }
  };
}
