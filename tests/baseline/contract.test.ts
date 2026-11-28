import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { deepEqual, equal, match, ok } from 'node:assert/strict';
import { test } from 'node:test';
import { profiles } from '../../tooling/profiles.ts';
import type { Expense, Group, GroupDetail, Member } from '../../specification/contract.ts';

async function availablePort() {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No loopback port allocated.');
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return address.port;
}

async function stop(child: ChildProcess) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, 'exit');
  child.kill();
  await exited;
}

for (const { id } of profiles) {
  test(id + ' satisfies the baseline HTTP contract', { timeout: 15000 }, async t => {
    const dataDir = await mkdtemp(join(tmpdir(), 'arcbench-test-'));
    const port = await availablePort();
    const origin = 'http://127.0.0.1:' + port;
    let child: ChildProcess | undefined;
    let stderr = '';
    t.after(async () => {
      if (child) await stop(child);
      await rm(dataDir, { recursive: true, force: true });
    });

    async function call<T>(path: string, expected: number, body?: unknown): Promise<T> {
      const response = await fetch(origin + path, body === undefined ? undefined : {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
      });
      const data = await response.json();
      equal(response.status, expected, path + ' ' + JSON.stringify(data));
      if (expected >= 400) equal(typeof data.error, 'string');
      return data as T;
    }

    async function boot() {
      child = spawn(process.execPath, ['architectures/' + id + '/server.ts'], {
        env: { ...process.env, PORT: String(port), ARCBENCH_DATA_DIR: dataDir },
        stdio: ['ignore', 'ignore', 'pipe']
      });
      child.stderr?.on('data', data => { stderr += data; });
      for (let attempt = 0; attempt < 80; attempt++) {
        if (child.exitCode !== null) break;
        try {
          const result = await fetch(origin + '/health', { signal: AbortSignal.timeout(200) });
          if (result.ok) {
            deepEqual(await result.json(), { architecture: id, status: 'ok' });
            return;
          }
        } catch {
          // Wait for the backend process.
        }
        await delay(50);
      }
      throw new Error('Backend did not start. ' + stderr);
    }

    await boot();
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

    if (child) await stop(child);
    await boot();
    deepEqual(await call<GroupDetail>(path, 200), updated);

    deepEqual(await call('/demo/reset', 200, {}), seeds);
    await call(path, 404);
  });
}
