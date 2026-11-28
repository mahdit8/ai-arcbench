const element = id => document.getElementById(id);
const profile = element('profile');
const groups = element('groups');
const details = element('group-details');
const empty = element('empty');
const health = element('health');
const reset = element('reset');
let selectedGroup;
let loadVersion = 0;
let busy = false;
let online = false;

function showError(message = '') {
  element('message').textContent = message;
  element('message').hidden = !message;
}

async function request(path, body) {
  const options = body === undefined ? undefined : {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body)
  };
  const result = await fetch(path, options);
  const data = await result.json();
  if (!result.ok) throw new Error(data.error);
  return data;
}

function route(path) {
  return '/api/' + profile.value + path;
}

function list(id, values, format) {
  const rows = values.map(value => Object.assign(document.createElement('li'), { textContent: format(value) }));
  element(id).replaceChildren(...rows);
}

function options(select, members) {
  select.replaceChildren(...members.map(({ id, name }) => new Option(name, id)));
}

function renderGroup(group) {
  const names = new Map(group.members.map(member => [member.id, member.name]));
  const name = id => names.get(id);
  const format = amount => amount.toLocaleString() + ' ' + group.currency;
  const outstanding = sign => group.balances
    .filter(balance => Math.sign(balance.amount) === sign)
    .map(balance => ({ id: balance.memberId, name: name(balance.memberId) }));

  element('group-name').textContent = group.name;
  element('currency').textContent = group.currency;
  list('members', group.members, member => member.name);
  list('balances', group.balances, balance =>
    name(balance.memberId) + ' · ' + (balance.amount > 0 ? '+' : '') + format(balance.amount));
  list('expenses', group.expenses, expense =>
    expense.description + ' · ' + format(expense.amount) + '\nPaid by ' + name(expense.payerId));
  list('settlements', group.settlements, settlement =>
    name(settlement.fromId) + ' → ' + name(settlement.toId) + ' · ' + format(settlement.amount));

  const expense = element('expense-form');
  expense.hidden = group.members.length === 0;
  options(expense.elements.payerId, group.members);
  element('participants').replaceChildren(...group.members.map(member => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    Object.assign(input, { type: 'checkbox', name: 'participantIds', value: member.id, checked: true });
    label.append(input, document.createTextNode(member.name));
    return label;
  }));
  const settlement = element('settlement-form');
  const debtors = outstanding(-1);
  const creditors = outstanding(1);
  settlement.hidden = !debtors.length || !creditors.length;
  options(settlement.elements.fromId, debtors);
  options(settlement.elements.toId, creditors);
  empty.hidden = true;
  details.hidden = false;
}

async function refresh() {
  const version = ++loadVersion;
  online = false;
  reset.disabled = true;
  element('group-form').querySelector('button').disabled = true;
  details.hidden = true;
  empty.hidden = true;
  health.textContent = 'Connecting';
  try {
    const [status, available] = await Promise.all([
      request(route('/health')),
      request(route('/groups'))
    ]);
    if (version !== loadVersion) return;
    selectedGroup = available.some(group => group.id === selectedGroup) ? selectedGroup : available[0]?.id;
    const selected = selectedGroup && await request(route('/groups/' + selectedGroup));
    if (version !== loadVersion) return;

    groups.replaceChildren(...available.map(group => {
      const button = document.createElement('button');
      button.textContent = group.name;
      if (group.id === selectedGroup) button.setAttribute('aria-current', 'true');
      button.addEventListener('click', () => {
        if (busy) return;
        selectedGroup = group.id;
        showError();
        void refresh();
      });
      return button;
    }));
    if (selected) renderGroup(selected);
    else empty.hidden = false;
    online = true;
    reset.disabled = false;
    element('group-form').querySelector('button').disabled = false;
    health.textContent = status.status === 'ok' ? 'Online' : 'Unavailable';
  } catch (error) {
    if (version !== loadVersion) return;
    groups.replaceChildren();
    health.textContent = 'Unavailable';
    reset.disabled = true;
    showError(error.message);
  }
}

async function mutate(action) {
  if (busy || !online) return;
  busy = true;
  profile.disabled = true;
  showError();
  try {
    await action();
    await refresh();
  } catch (error) {
    showError(error.message);
    try {
      await request(route('/health'));
    } catch {
      health.textContent = 'Unavailable';
    }
  } finally {
    busy = false;
    profile.disabled = false;
  }
}

function form(id, action) {
  const target = element(id);
  target.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(target);
    void mutate(async () => {
      await action(Object.fromEntries(data), data);
      target.reset();
    });
  });
}

form('group-form', async input => {
  selectedGroup = (await request(route('/groups'), input)).id;
});
form('member-form', input => request(route('/groups/' + selectedGroup + '/members'), input));
form('expense-form', (input, data) => request(route('/groups/' + selectedGroup + '/expenses'), {
  ...input, amount: Number(input.amount), participantIds: data.getAll('participantIds')
}));
form('settlement-form', input => request(route('/groups/' + selectedGroup + '/settlements'), {
  ...input, amount: Number(input.amount)
}));

profile.addEventListener('change', () => {
  selectedGroup = undefined;
  for (const form of document.querySelectorAll('form')) form.reset();
  showError();
  void refresh();
});

reset.addEventListener('click', () => {
  if (!window.confirm('Replace this backend’s data with the demo groups?')) return;
  void mutate(async () => {
    await request(route('/demo/reset'), {});
    selectedGroup = undefined;
  });
});

try {
  const available = await request('/api/profiles');
  profile.replaceChildren(...available.map(item => new Option(item.label, item.id)));
  profile.disabled = false;
  await refresh();
} catch (error) {
  health.textContent = 'Unavailable';
  showError(error.message);
}
