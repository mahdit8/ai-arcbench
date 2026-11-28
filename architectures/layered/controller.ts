import { http, HttpError, json, jsonBody } from '../../tooling/http.ts';
import { ServiceError, type createService } from './service.ts';

const errors = { input: 400, missing: 404, conflict: 409 };

export function controller(service: ReturnType<typeof createService>, architecture: string) {
  return http(async (request, response) => {
    try {
      const path = new URL(request.url ?? '/', 'http://localhost').pathname;
      const method = request.method;

      if (method === 'GET' && path === '/health') return json(response, 200, { status: 'ok', architecture });
      if (method === 'GET' && path === '/groups') return json(response, 200, service.groups());
      if (method === 'POST' && path === '/groups') {
        return json(response, 201, service.createGroup(await jsonBody(request)));
      }
      if (method === 'POST' && path === '/demo/reset') return json(response, 200, service.reset());

      const route = /^\/groups\/([^/]+)(?:\/(members|expenses|settlements))?$/.exec(path);
      if (route) {
        const [, id, collection] = route;
        if (method === 'GET' && !collection) return json(response, 200, service.group(id));
        if (method === 'POST' && collection) {
          const input = await jsonBody(request);
          if (collection === 'members') return json(response, 201, service.addMember(id, input));
          if (collection === 'expenses') return json(response, 201, service.addExpense(id, input));
          return json(response, 201, service.addSettlement(id, input));
        }
      }
      throw new HttpError(404, 'Route not found.');
    } catch (error) {
      if (error instanceof ServiceError) throw new HttpError(errors[error.kind], error.message);
      throw error;
    }
  });
}
