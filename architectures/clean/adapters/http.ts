import { HttpError } from '../../../tooling/http.ts';
import { serveRoutes, type Route } from '../../../tooling/routing.ts';
import { RuleError } from '../entities/group.ts';
import type { splitBill } from '../use-cases/split-bill.ts';

const errorStatus = { invalid: 400, missing: 404, conflict: 409 };

export function cleanHttp(architecture: string, app: ReturnType<typeof splitBill>) {
  const routes: Route[] = [
    { method: 'GET', path: '/groups', status: 200, handle: app.listGroups },
    { method: 'GET', path: '/groups/:groupId', status: 200, handle: ({ groupId }) => app.getGroup(groupId) },
    { method: 'POST', path: '/groups', status: 201, parseBody: true, handle: ({ body }) => app.createGroup(body) },
    { method: 'POST', path: '/groups/:groupId/members', status: 201, parseBody: true, handle: ({ groupId, body }) => app.addMember(groupId, body) },
    { method: 'POST', path: '/groups/:groupId/expenses', status: 201, parseBody: true, handle: ({ groupId, body }) => app.addExpense(groupId, body) },
    { method: 'POST', path: '/groups/:groupId/settlements', status: 201, parseBody: true, handle: ({ groupId, body }) => app.addSettlement(groupId, body) },
    { method: 'POST', path: '/demo/reset', status: 200, handle: app.reset }
  ];

  return serveRoutes(architecture, routes.map(route => ({
    ...route,
    handle(input) {
      try {
        return route.handle(input);
      } catch (error) {
        if (error instanceof RuleError) throw new HttpError(errorStatus[error.kind], error.message);
        throw error;
      }
    }
  })));
}
