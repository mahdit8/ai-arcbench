import { http, HttpError, json, jsonBody } from './http.ts';

type RequestBody = Record<string, unknown>;
type Handler = (input: { groupId: string; body: RequestBody }) => unknown;

export type Route = {
  method: 'GET' | 'POST';
  path: string;
  status: 200 | 201;
  parseBody?: boolean;
  handle: Handler;
};

export function serveRoutes(architecture: string, routes: Route[]) {
  return http(async (request, response) => {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (request.method === 'GET' && pathname === '/health') {
      return json(response, 200, { status: 'ok', architecture });
    }
    const segments = pathname.split('/');
    for (const route of routes) {
      if (route.method !== request.method) continue;
      const pattern = route.path.split('/');
      if (segments.length !== pattern.length) continue;
      if (!pattern.every((part, index) => part === ':groupId' ? !!segments[index] : part === segments[index])) continue;

      const groupId = segments[pattern.indexOf(':groupId')] ?? '';
      const body = route.parseBody ? await jsonBody(request) : {};
      return json(response, route.status, route.handle({ groupId, body }));
    }
    throw new HttpError(404, 'Route not found.');
  });
}
