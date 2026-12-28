import { Hono, type MiddlewareHandler } from 'hono';
import { compress } from 'hono/compress';
import { etag } from 'hono/etag';
import type { Endpoint } from '../endpoint.ts';
import { errorResponse, INTERNAL_ERROR, METHOD_NOT_ALLOWED, NOT_FOUND } from '../error-response.ts';
import type { RequestHandler } from '../http-server.ts';
import type { Logger } from '../logger.ts';

export function createHonoRequestHandler(
  endpoints: readonly Endpoint[],
  logger: Logger,
): RequestHandler {
  const app = new Hono();
  app.use(logRequests(logger), compress(), etag());
  for (const endpoint of endpoints) addEndpoint(app, endpoint);
  app.notFound(() => errorResponse(NOT_FOUND));
  app.onError((error) => {
    logger.error(error);
    return errorResponse(INTERNAL_ERROR);
  });
  return async (request) => app.fetch(request);
}

function addEndpoint(app: Hono, endpoint: Endpoint): void {
  // Hono also answers HEAD requests with this handler.
  app.get(endpoint.path, () => endpoint.get());
  app.all(endpoint.path, () => errorResponse(METHOD_NOT_ALLOWED, { Allow: 'GET, HEAD' }));
}

function logRequests(logger: Logger): MiddlewareHandler {
  return async (context, next) => {
    const start = performance.now();
    await next();
    const duration = Math.round(performance.now() - start);
    const { method, path } = context.req;
    logger.info(`${method} ${path} ${String(context.res.status)} ${String(duration)}ms`);
  };
}
