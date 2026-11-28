import { deepEqual, equal, ok } from 'node:assert/strict';
import type { Expense, Group, GroupDetail, Member } from '../../specification/contract.ts';

export const taskIds = ['T001', 'T007', 'T015'] as const;
export type TaskId = typeof taskIds[number];
type Method = 'GET' | 'POST' | 'PUT';

export function httpClient(origin: string) {
  return async (method: Method, path: string, body?: unknown) => {
    const response = await fetch(origin + path, {
      method,
      ...(body === undefined ? {} : {
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
      }),
      signal: AbortSignal.timeout(3000)
    });
    return { status: response.status, value: await response.json() as unknown };
  };
}

export type Client = ReturnType<typeof httpClient>;
type Check = { name: string; run: () => Promise<void> };
type Percentage = { memberId: string; basisPoints: number };
type WeightedExpense = Expense & { percentages: Percentage[] };
type ReversedExpense = Expense & { reversedAt: string };

export function acceptance(task: TaskId, send: Client, restart: () => Promise<void>): Check[] {
  async function call<T>(method: Method, path: string, status: number, body?: unknown) {
    const result = await send(method, path, body);
    equal(result.status, status, method + ' ' + path);
    if (status >= 400) ok(result.value && 'error' in Object(result.value));
    return result.value as T;
  }

  async function group(count = 2) {
    const entry = await call<Group>('POST', '/groups', 201, { name: 'Evaluator fixture', currency: 'JPY' });
    const path = '/groups/' + entry.id;
    const ids: string[] = [];
    for (let index = 0; index < count; index++) {
      ids.push((await call<Member>('POST', path + '/members', 201, { name: 'Member ' + index })).id);
    }
    return { path, ids: ids.sort(), read: () => call<GroupDetail>('GET', path, 200) };
  }

  function amounts(detail: GroupDetail, ids: string[]) {
    return ids.map(id => detail.balances.find(item => item.memberId === id)?.amount);
  }

  if (task === 'T001') return [
    {
      name: 'exact proportions, remainder order, and persistence',
      async run() {
        const ledger = await group(3);
        const [a, b, c] = ledger.ids;
        const percentages = [{ memberId: a, basisPoints: 5000 }, { memberId: b, basisPoints: 2500 }, { memberId: c, basisPoints: 2500 }];
        const expense = await call<WeightedExpense>('POST', ledger.path + '/expenses', 201, {
          description: 'weighted', payerId: a, participantIds: [c, b, a], amount: 11, percentages: [percentages[1], percentages[0], percentages[2]]
        });
        deepEqual(expense.percentages, percentages);
        deepEqual(expense.shares, ledger.ids.map((memberId, index) => ({ memberId, amount: [5, 3, 3][index] })));
        deepEqual(amounts(await ledger.read(), ledger.ids), [6, -3, -3]);
        const one = await call<WeightedExpense>('POST', ledger.path + '/expenses', 201, {
          description: 'tie', payerId: a, participantIds: [b, a], amount: 1,
          percentages: [{ memberId: b, basisPoints: 5000 }, { memberId: a, basisPoints: 5000 }]
        });
        deepEqual(one.shares, [{ memberId: a, amount: 1 }, { memberId: b, amount: 0 }]);
        const before = await ledger.read();
        await restart();
        deepEqual(await ledger.read(), before);
      }
    }, {
      name: 'large amounts avoid floating-point remainders',
      async run() {
        const { path, ids: [a, b] } = await group();
        const amount = 999_999_999_999;
        const entry = await call<WeightedExpense>('POST', path + '/expenses', 201, {
          description: 'large', payerId: b, participantIds: [a, b], amount,
          percentages: [{ memberId: a, basisPoints: 3333 }, { memberId: b, basisPoints: 6667 }]
        });
        const product = BigInt(amount) * 3333n;
        const firstShare = Number((product + 5000n) / 10000n);
        deepEqual(entry.shares, [{ memberId: a, amount: firstShare }, { memberId: b, amount: amount - firstShare }]);
      }
    }, {
      name: 'bad percentage inputs leave the ledger intact',
      async run() {
        const ledger = await group();
        const [a, b] = ledger.ids;
        const entry = (memberId: string, basisPoints: number) => ({ memberId, basisPoints });
        const bad = [
          [entry(a, 10000)], [entry(a, 5000), entry(a, 5000)], [entry(a, 5000), entry('foreign', 5000)],
          [entry(a, 0), entry(b, 10000)], [entry(a, 5000.5), entry(b, 4999.5)], [entry(a, 10001), entry(b, -1)],
          [entry(a, 5000), entry(b, 4999)], [entry(a, 3000), entry(b, 4000), entry('foreign', 3000)],
          [], null, { [a]: 5000, [b]: 5000 }
        ];
        const expected = await ledger.read();
        for (const percentages of bad) {
          await call('POST', ledger.path + '/expenses', 400, {
            description: 'malformed', payerId: a, participantIds: [a, b], amount: 11, percentages
          });
          deepEqual(await ledger.read(), expected);
        }
      }
    }
  ];

  if (task === 'T007') return [
    {
      name: 'edit and reverse historical expenses while retaining settlements',
      async run() {
        const ledger = await group();
        const [a, b] = ledger.ids;
        const expenses = ledger.path + '/expenses';
        const initial = await call<Expense>('POST', expenses, 201, { payerId: a, participantIds: [a, b], amount: 100, description: 'Travel' });
        const settlement = await call('POST', ledger.path + '/settlements', 201, { fromId: b, toId: a, amount: 20 });
        const path = expenses + '/' + initial.id;
        const edited = { payerId: b, participantIds: [a], amount: 70, description: 'Corrected' };
        const changed = await call<Expense>('PUT', path, 200, edited);
        equal(changed.id, initial.id);
        equal(changed.createdAt, initial.createdAt);
        deepEqual(changed.shares, [{ memberId: a, amount: 70 }]);
        deepEqual(amounts(await ledger.read(), ledger.ids), [-90, 90]);
        const reversed = await call<ReversedExpense>('POST', path + '/reverse', 200);
        equal(reversed.id, initial.id);
        equal(new Date(reversed.reversedAt).toISOString(), reversed.reversedAt);
        const after = await ledger.read();
        deepEqual(after.expenses, [reversed]);
        deepEqual(after.settlements, [settlement]);
        deepEqual(amounts(after, ledger.ids), [-20, 20]);

        await call('PUT', path, 409, edited);
        await call('POST', path + '/reverse', 409);
        await call('PUT', expenses + '/00000000-0000-4000-8000-000000000010', 404, edited);
        await call('POST', '/groups/00000000-0000-4000-8000-000000000010/expenses/' + initial.id + '/reverse', 404);
        await restart();
        deepEqual(await ledger.read(), after);
      }
    }, {
      name: 'active limits and rejected edits',
      async run() {
        const ledger = await group();
        const [a, b] = ledger.ids;
        const expenses = ledger.path + '/expenses';
        const input = { payerId: a, participantIds: [b, a], amount: 1, description: 'Cap check' };
        const first = await call<Expense>('POST', expenses, 201, input);
        await call('POST', expenses, 201, { ...input, amount: 999_999_999_999 });
        const before = await ledger.read();
        await call('PUT', expenses + '/' + first.id, 400, { ...input, participantIds: [] });
        await call('PUT', expenses + '/' + first.id, 409, { ...input, amount: 2 });
        deepEqual(await ledger.read(), before);
        await call('POST', expenses + '/' + first.id + '/reverse', 200);
        await call('POST', expenses, 201, { ...input, description: 'Replacement' });
      }
    }
  ];

  return [
    {
      name: 'duplicates use the declared identity and preserve the ledger',
      async run() {
        const ledger = await group();
        const [a, b] = ledger.ids;
        const expenses = ledger.path + '/expenses';
        const base = { payerId: a, participantIds: [a, b], amount: 99, description: 'Train' };
        await call('POST', expenses, 201, base);
        const recorded = await ledger.read();
        await call('POST', expenses, 409, { ...base, participantIds: [b, a], description: ' Train ' });
        await call('POST', expenses, 400, { ...base, participantIds: [a, a] });
        deepEqual(await ledger.read(), recorded);

        for (const variant of [{ payerId: b }, { amount: 98 }, { participantIds: [a] }, { description: 'train' }]) {
          await call('POST', expenses, 201, { ...base, ...variant });
        }
        const other = await group();
        await call('POST', other.path + '/expenses', 201, { ...base, payerId: other.ids[0], participantIds: other.ids });
        const before = await ledger.read();
        await restart();
        await call('POST', expenses, 409, base);
        deepEqual(await ledger.read(), before);
      }
    }, {
      name: 'concurrent duplicate requests record one expense',
      async run() {
        const ledger = await group();
        const input = { payerId: ledger.ids[0], participantIds: ledger.ids, amount: 100, description: 'Concurrent' };
        const path = ledger.path + '/expenses';
        const responses = await Promise.all([send('POST', path, input), send('POST', path, input)]);
        deepEqual(responses.map(result => result.status).sort((a, b) => a - b), [201, 409]);
        const detail = await ledger.read();
        equal(detail.expenses.length, 1);
        deepEqual(amounts(detail, ledger.ids), [50, -50]);
      }
    }
  ];
}
