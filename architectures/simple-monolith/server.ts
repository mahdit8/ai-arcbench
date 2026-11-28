import { randomUUID } from 'node:crypto';
import { moneyLimit, type GroupDetail, type Group, type Member } from '../../specification/contract.ts';
import { demo } from '../../specification/demo.ts';
import { http, HttpError, json, jsonBody } from '../../tooling/http.ts';
import { backendOptions, openSnapshot } from '../../tooling/storage.ts';

const architecture = 'simple-monolith';
const options = backendOptions(architecture, 4311);
const store = openSnapshot(options.data, demo);
type RecordGroup = ReturnType<typeof demo>[number];

function header({ id, name, currency, createdAt }: Group): Group {
  return { id, name, currency, createdAt };
}

function balances(group: RecordGroup): GroupDetail['balances'] {
  const amounts = new Map(group.members.map(member => [member.id, 0]));
  for (const expense of group.expenses) {
    amounts.set(expense.payerId, amounts.get(expense.payerId)! + expense.amount);
    for (const share of expense.shares) {
      amounts.set(share.memberId, amounts.get(share.memberId)! - share.amount);
    }
  }
  for (const settlement of group.settlements) {
    amounts.set(settlement.fromId, amounts.get(settlement.fromId)! + settlement.amount);
    amounts.set(settlement.toId, amounts.get(settlement.toId)! - settlement.amount);
  }
  return Array.from(amounts, ([memberId, amount]) => ({ memberId, amount }));
}

function text(value: unknown) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed || [...trimmed].length > 100) throw new HttpError(400, 'Enter 1–100 characters.');
  return trimmed;
}

function memberId(members: Member[], value: unknown) {
  const member = members.find(item => item.id === value);
  if (!member) throw new HttpError(400, 'Select a member of this group.');
  return member.id;
}

function entryAmount(value: unknown, entries: { amount: number }[]) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1 || value > moneyLimit) {
    throw new HttpError(400, 'Enter a positive integer amount within the limit.');
  }
  if (entries.reduce((total, entry) => total + entry.amount, 0) + value > moneyLimit) {
    throw new HttpError(409, 'Group amount limit reached.');
  }
  return value;
}

http(async (req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  const method = req.method;
  if (method === 'GET' && path === '/health') return json(res, 200, { status: 'ok', architecture });
  if (method === 'GET' && path === '/groups') return json(res, 200, store.read().map(header));
  if (method === 'POST' && path === '/demo/reset') {
    const groups = demo();
    store.save(groups);
    return json(res, 200, groups.map(header));
  }
  if (method === 'POST' && path === '/groups') {
    const body = await jsonBody(req);
    if (typeof body.currency !== 'string' || !/^[A-Z]{3}$/.test(body.currency)) {
      throw new HttpError(400, 'Enter a three-letter uppercase currency code.');
    }
    const group = {
      id: randomUUID(), name: text(body.name), currency: body.currency,
      createdAt: new Date().toISOString(), members: [], expenses: [], settlements: []
    };
    store.save([...store.read(), group]);
    return json(res, 201, header(group));
  }
  const match = /^\/groups\/([^/]+)(?:\/(members|expenses|settlements))?$/.exec(path);
  if (!match || (match[2] ? method !== 'POST' : method !== 'GET')) {
    throw new HttpError(404, 'Route not found.');
  }
  const body = match[2] ? await jsonBody(req) : {};
  const groups = store.read();
  const original = groups.find(item => item.id === match[1]);
  if (!original) throw new HttpError(404, 'Group not found.');
  if (!match[2]) return json(res, 200, { ...original, balances: balances(original) });

  const group = structuredClone(original);
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  let record;
  switch (match[2]) {
    case 'members':
      record = { id, name: text(body.name) };
      group.members.push(record);
      break;
    case 'expenses': {
      const payerId = memberId(group.members, body.payerId);
      if (!Array.isArray(body.participantIds) || !body.participantIds.length) {
        throw new HttpError(400, 'Select participants.');
      }
      const participantIds = body.participantIds.map(value => memberId(group.members, value)).sort();
      if (new Set(participantIds).size !== participantIds.length) {
        throw new HttpError(400, 'Select each participant once.');
      }
      const amount = entryAmount(body.amount, group.expenses);
      const base = Math.floor(amount / participantIds.length);
      const remaining = amount % participantIds.length;
      record = {
        id, createdAt, description: text(body.description), payerId, participantIds, amount,
        shares: participantIds.map((memberId, index) => ({ memberId, amount: base + Number(index < remaining) }))
      };
      group.expenses.push(record);
      break;
    }
    case 'settlements': {
      const fromId = memberId(group.members, body.fromId);
      const toId = memberId(group.members, body.toId);
      if (fromId === toId) throw new HttpError(400, 'Select two different members.');
      const amount = entryAmount(body.amount, group.settlements);
      const current = balances(group);
      if (amount > -current.find(item => item.memberId === fromId)!.amount ||
          amount > current.find(item => item.memberId === toId)!.amount) {
        throw new HttpError(409, 'Settlement exceeds outstanding balances.');
      }
      record = { id, createdAt, fromId, toId, amount };
      group.settlements.push(record);
      break;
    }
  }
  store.save(groups.map(item => item.id === group.id ? group : item));
  json(res, 201, record);
}).listen(options.port, '127.0.0.1');
