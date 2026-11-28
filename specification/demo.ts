import type { GroupDetail } from './contract.ts';

export function demo(): Omit<GroupDetail, 'balances'>[] {
  const createdAt = '2026-01-01T00:00:00.000Z';
  const alex = '00000000-0000-4000-8000-000000000002';
  const sam = '00000000-0000-4000-8000-000000000003';
  return [{
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Japan Trip',
    currency: 'JPY',
    createdAt,
    members: [{ id: alex, name: 'Alex' }, { id: sam, name: 'Sam' }],
    expenses: [{
      id: '00000000-0000-4000-8000-000000000004',
      description: 'Hotel',
      payerId: alex,
      participantIds: [alex, sam],
      amount: 12000,
      shares: [{ memberId: alex, amount: 6000 }, { memberId: sam, amount: 6000 }],
      createdAt
    }],
    settlements: []
  }];
}
