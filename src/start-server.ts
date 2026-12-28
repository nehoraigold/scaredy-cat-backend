import type { MovieReader } from './domain/movie-reader.ts';
import { createHonoRequestHandler } from './http/hono/hono-request-handler.ts';
import { NodeHttpServer } from './http/hono/node-http-server.ts';
import type { RunningServer, ServerAddress } from './http/http-server.ts';
import type { Logger } from './http/logger.ts';
import { MovieListEndpoint } from './http/movie-list-endpoint.ts';

export async function startServer(
  address: ServerAddress,
  movies: MovieReader,
  logger: Logger,
): Promise<RunningServer> {
  const handle = createHonoRequestHandler([new MovieListEndpoint(movies)], logger);
  return new NodeHttpServer(handle, logger).listen(address);
}
