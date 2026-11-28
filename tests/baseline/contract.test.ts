import { resolve } from 'node:path';
import { deepEqual, equal, match, ok } from 'node:assert/strict';
import { test } from 'node:test';
import { profiles } from '../../tooling/profiles.ts';
import type { Expense, Group, GroupDetail, Member } from '../../specification/contract.ts';

import { openBackend } from '../support/backend.ts';

const selected = process.env.ARCBENCH_TEST_PROFILE;
const root = resolve(process.env.ARCBENCH_TEST_ROOT ?? '.');
const chosen = profiles.filter(({ id }) => !selected || selected === id);
ok(chosen.length, 'Unknown backend profile.');

for (const { id } of chosen) {
  test(id + ' satisfies the baseline HTTP contract', { timeout: 15000 }, async t => {
    const backend = await openBackend(root, id);
    const { origin } = backend;
    t.after(() => backend.close());

    async function call<T>(path: string, expected: number, body?: unknown): Promise<T> {
      const response = await fetch(origin + path, body === undefined ? undefined : {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
      });
      const data = await response.json();
      equal(response.status, expected, path + ' ' + JSON.stringify(data));
      if (expected >= 400) equal(typeof data.error, 'string');
      return data as T;
    }

    await backend.restart();
    const seeds = await call<Group[]>('/groups', 200);
    deepEqual(seeds.map(group => group.name), ['Japan Trip']);
    await call('/groups', 400, { name: 'Test', currency: 'jpy' });
    await call('/groups', 400, { name: '  ', currency: 'JPY' });
    const group = await call<Group>('/groups', 201, { name: ' Test ', currency: 'JPY' });
    equal(group.name, 'Test');
    match(group.id, /^[0-9a-f-]{36}$/);
    equal(new Date(group.createdAt).toISOString(), group.createdAt);
    const path = '/groups/' + group.id;
    const a = await call<Member>(path + '/members', 201, { name: 'Alex' });
    const [b, c] = await Promise.all([
      call<Member>(path + '/members', 201, { name: 'Blair' }),
      call<Member>(path + '/members', 201, { name: 'Casey' })
    ]);
    const input = { description: 'Dinner', payerId: a.id, participantIds: [c.id, a.id, b.id], amount: 100 };
    await call(path + '/expenses', 400, { ...input, participantIds: [a.id, a.id] });
    await call(path + '/expenses', 400, { ...input, participantIds: ['outsider'] });
    await call(path + '/expenses', 400, { ...input, participantIds: [] });
    await call(path + '/expenses', 400, { ...input, payerId: 'outsider' });
    await call(path + '/expenses', 400, { ...input, amount: 1.5 });
    const expense = await call<Expense>(path + '/expenses', 201, input);
    const order = [a.id, b.id, c.id].sort();
    deepEqual(expense.participantIds, order);
    deepEqual(expense.shares, order.map((memberId, index) => ({ memberId, amount: index === 0 ? 34 : 33 })));
    const initial = await call<GroupDetail>(path, 200);
    equal(initial.members.length, 3);
    deepEqual(initial.expenses, [expense]);
    const byMember = new Map(initial.balances.map(balance => [balance.memberId, balance.amount]));
    for (const share of expense.shares) {
      equal(byMember.get(share.memberId), (share.memberId === a.id ? 100 : 0) - share.amount);
    }
    const settlement = { fromId: b.id, toId: a.id, amount: -byMember.get(b.id)! };
    await call(path + '/settlements', 400, { ...settlement, toId: b.id });
    await call(path + '/settlements', 409, { ...settlement, amount: settlement.amount + 1 });
    await call(path + '/settlements', 409, { ...settlement, fromId: a.id, toId: b.id });
    const recorded = await call(path + '/settlements', 201, settlement);
    const updated = await call<GroupDetail>(path, 200);
    deepEqual(updated.settlements, [recorded]);
    equal(updated.balances.find(balance => balance.memberId === b.id)?.amount, 0);
    equal(updated.balances.reduce((sum, balance) => sum + balance.amount, 0), 0);
    await call(path + '/settlements', 409, settlement);
    await call(path + '/expenses', 409, { ...input, amount: 1_000_000_000_000 });
    await call('/groups/missing', 404);

    const invalid = await fetch(origin + '/groups', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{'
    });
    equal(invalid.status, 400);
    ok((await invalid.json()).error);

    await backend.restart();
    deepEqual(await call<GroupDetail>(path, 200), updated);

    deepEqual(await call('/demo/reset', 200, {}), seeds);
    await call(path, 404);
  });
}
