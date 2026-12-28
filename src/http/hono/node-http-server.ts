import { once } from 'node:events';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { promisify } from 'node:util';
import { getRequestListener, RequestError } from '@hono/node-server';
import { BAD_REQUEST, errorResponse, INTERNAL_ERROR } from '../error-response.ts';
import type { HttpServer, RequestHandler, RunningServer, ServerAddress } from '../http-server.ts';
import type { Logger } from '../logger.ts';

export class NodeHttpServer implements HttpServer {
  readonly #handle: RequestHandler;
  readonly #logger: Logger;

  constructor(handle: RequestHandler, logger: Logger) {
    this.#handle = handle;
    this.#logger = logger;
  }

  async listen({ host, port }: ServerAddress): Promise<RunningServer> {
    const server = this.#createServer();
    server.listen(port, host);
    await once(server, 'listening');
    return {
      port: (server.address() as AddressInfo).port,
      close: promisify(server.close.bind(server)),
    };
  }

  #createServer(): Server {
    const listener = getRequestListener(this.#handle, {
      overrideGlobalObjects: false,
      errorHandler: (error) => this.#toResponse(error),
    });
    return createServer((request, response) => void listener(request, response));
  }

  #toResponse(error: unknown): Response {
    if (error instanceof RequestError) return errorResponse(BAD_REQUEST);
    this.#logger.error(error);
    return errorResponse(INTERNAL_ERROR);
  }
}
