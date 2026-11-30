import { readFileSync } from 'node:fs';
import { http, HttpError, json, jsonBody } from '../../tooling/http.ts';
import { endpoints } from '../../tooling/profiles.ts';

const files = [
  ['/', 'index.html', 'text/html'],
  ['/app.js', 'app.js', 'text/javascript'],
  ['/style.css', 'style.css', 'text/css'],
  ['/benchmark-workflow.html', '../../docs/benchmark-workflow.html', 'text/html'],
  ['/benchmark-workflow.svg', '../../docs/benchmark-workflow.svg', 'image/svg+xml']
] as const;
const assets = new Map<string, { data: Buffer; type: string }>(files.map(([route, file, type]) => [route, {
  data: readFileSync(new URL(file, import.meta.url)), type: type + '; charset=utf-8'
}]));

const backends = endpoints();

http(async (request, response) => {
  const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
  const asset = assets.get(pathname);
  if (request.method === 'GET' && asset) {
    response.writeHead(200, { 'content-type': asset.type });
    response.end(asset.data);
    return;
  }
  if (request.method === 'GET' && pathname === '/api/profiles') {
    return json(response, 200, backends.map(({ id, label }) => ({ id, label })));
  }
  const match = /^\/api\/([^/]+)(\/(?:health|demo\/reset|groups(?:\/[a-zA-Z0-9-]+(?:\/(?:members|expenses|settlements))?)?))$/.exec(pathname);
  const backend = backends.find(item => item.id === match?.[1]);
  if (!match || !backend || (request.method !== 'GET' && request.method !== 'POST')) {
    throw new HttpError(404, 'Route not found.');
  }

  const reset = match[2] === '/demo/reset';
  const body = request.method === 'POST' ? JSON.stringify(await jsonBody(request)) : undefined;
  try {
    const result = await fetch(backend.url + match[2], {
      method: request.method,
      body: reset ? undefined : body,
      headers: body && !reset ? { 'content-type': 'application/json' } : undefined,
      signal: AbortSignal.timeout(3000)
    });
    json(response, result.status, await result.json());
  } catch {
    throw new HttpError(502, 'The selected backend is unavailable.');
  }
}).listen(Number(process.env.PORT ?? process.env.WEB_PORT ?? 4310), '127.0.0.1');
