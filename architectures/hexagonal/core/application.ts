import { balances, recordingAmount, recordName, Rejection, requireIds } from './ledger.ts';
import type { IdentityPort, LedgerPort, SplitBillPort, StoredGroup } from './ports.ts';

function publicGroup({ id, name, currency, createdAt }: StoredGroup) {
  return { id, name, currency, createdAt };
}

export function application(ledger: LedgerPort, identity: IdentityPort): SplitBillPort {
  function groupFor(id: string) {
    const group = ledger.load(id);
    if (!group) throw new Rejection('missing', 'Group not found.');
    return group;
  }

  return {
    groups: () => ledger.list().map(publicGroup),
    group(id) {
      const group = groupFor(id);
      return { ...group, balances: balances(group) };
    },
    create(fields) {
      const { currency } = fields;
      if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
        throw new Rejection('invalid', 'Enter a three-letter uppercase currency code.');
      }
      const group: StoredGroup = {
        id: identity.id(), createdAt: identity.now(), currency, name: recordName(fields.name),
        members: [], expenses: [], settlements: []
      };
      ledger.insert(group);
      return publicGroup(group);
    },
    enroll(id, fields) {
      const group = groupFor(id);
      const member = { id: identity.id(), name: recordName(fields.name) };
      ledger.update({ ...group, members: group.members.concat(member) });
      return member;
    },
    charge(id, fields) {
      const group = groupFor(id);
      const [payerId] = requireIds(group, [fields.payerId]);
      if (!Array.isArray(fields.participantIds) || !fields.participantIds.length) {
        throw new Rejection('invalid', 'Select participants.');
      }
      const participantIds = requireIds(group, fields.participantIds).sort();
      if (new Set(participantIds).size !== participantIds.length) {
        throw new Rejection('invalid', 'Select each participant once.');
      }
      const amount = recordingAmount(fields.amount, group.expenses);
      const count = participantIds.length;
      const quotient = Math.floor(amount / count);
      const remainder = amount % count;
      const shares = participantIds.map((memberId, index) => ({
        memberId, amount: quotient + (index < remainder ? 1 : 0)
      }));
      const expense = {
        id: identity.id(), createdAt: identity.now(), description: recordName(fields.description),
        amount, shares, participantIds, payerId
      };
      ledger.update({ ...group, expenses: group.expenses.concat(expense) });
      return expense;
    },
    settle(id, fields) {
      const group = groupFor(id);
      const [fromId, toId] = requireIds(group, [fields.fromId, fields.toId]);
      if (fromId === toId) throw new Rejection('invalid', 'Select two different members.');
      const amount = recordingAmount(fields.amount, group.settlements);
      const current = new Map(balances(group).map(balance => [balance.memberId, balance.amount]));
      if (current.get(fromId)! > -amount || current.get(toId)! < amount) {
        throw new Rejection('conflict', 'Settlement exceeds outstanding balances.');
      }
      const settlement = { id: identity.id(), createdAt: identity.now(), amount, fromId, toId };
      ledger.update({ ...group, settlements: group.settlements.concat(settlement) });
      return settlement;
    },
    restoreDemo: () => ledger.restoreDemo().map(publicGroup)
  };
}
