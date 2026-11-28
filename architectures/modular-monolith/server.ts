import { HttpError } from '../../tooling/http.ts';
import { serveRoutes, type Route } from '../../tooling/routing.ts';
import { backendOptions } from '../../tooling/storage.ts';
import { balancesModule } from './modules/balances/index.ts';
import { expensesModule } from './modules/expenses/index.ts';
import { groupsModule } from './modules/groups/index.ts';
import { settlementHistory, settlementWriter } from './modules/settlements/index.ts';
import { localState } from './state.ts';
import { ModuleError } from './errors.ts';

const architecture = 'modular-monolith';
const { port, data } = backendOptions(architecture, 4316);
const state = localState(data);
const groups = groupsModule(state.groups);
const expenses = expensesModule(state.expenses, groups);
const settlements = settlementHistory(state.settlements);
const balances = balancesModule(groups, expenses, settlements);
const settlement = settlementWriter(state.settlements, balances);

const routes: Route[] = [
  { method: 'GET', path: '/groups', status: 200, handle: groups.list },
  { method: 'POST', path: '/groups', status: 201, parseBody: true, handle: ({ body }) => groups.create(body) },
  {
    method: 'GET', path: '/groups/:groupId', status: 200,
    handle({ groupId }) {
      return {
        ...groups.info(groupId), members: groups.members(groupId), expenses: expenses.history(groupId),
        settlements: settlements.history(groupId), balances: balances.forGroup(groupId)
      };
    }
  },
  { method: 'POST', path: '/groups/:groupId/members', status: 201, parseBody: true, handle: ({ groupId, body }) => groups.addMember(groupId, body) },
  { method: 'POST', path: '/groups/:groupId/expenses', status: 201, parseBody: true, handle: ({ groupId, body }) => expenses.record(groupId, body) },
  { method: 'POST', path: '/groups/:groupId/settlements', status: 201, parseBody: true, handle: ({ groupId, body }) => settlement.record(groupId, body) },
  { method: 'POST', path: '/demo/reset', status: 200, handle: groups.reset }
];

serveRoutes(architecture, routes.map(route => ({
  ...route,
  handle(input) {
    try {
      return route.handle(input);
    } catch (error) {
      if (error instanceof ModuleError) throw new HttpError(error.status, error.message);
      throw error;
    }
  }
}))).listen(port, '127.0.0.1');
