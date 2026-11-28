import { HttpError } from '../../../tooling/http.ts';
import { serveRoutes, type Route } from '../../../tooling/routing.ts';
import { Rejection } from '../core/ledger.ts';
import type { SplitBillPort } from '../core/ports.ts';

export function rest(architecture: string, port: SplitBillPort) {
  const rejectionCodes = { invalid: 400, missing: 404, conflict: 409 };
  const routes: Route[] = [
    { path: '/groups', method: 'GET', status: 200, handle: () => port.groups() },
    { path: '/groups/:groupId', method: 'GET', status: 200, handle: event => port.group(event.groupId) },
    { path: '/groups', method: 'POST', status: 201, parseBody: true, handle: event => port.create(event.body) },
    { path: '/groups/:groupId/members', method: 'POST', status: 201, parseBody: true, handle: event => port.enroll(event.groupId, event.body) },
    { path: '/groups/:groupId/expenses', method: 'POST', status: 201, parseBody: true, handle: event => port.charge(event.groupId, event.body) },
    { path: '/groups/:groupId/settlements', method: 'POST', status: 201, parseBody: true, handle: event => port.settle(event.groupId, event.body) },
    { path: '/demo/reset', method: 'POST', status: 200, handle: () => port.restoreDemo() }
  ];
  return serveRoutes(architecture, routes.map(endpoint => ({
    ...endpoint,
    handle(event) {
      try {
        return endpoint.handle(event);
      } catch (error) {
        if (error instanceof Rejection) throw new HttpError(rejectionCodes[error.reason], error.message);
        throw error;
      }
    }
  })));
}
