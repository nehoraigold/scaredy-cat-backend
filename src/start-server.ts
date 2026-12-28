import { fileURLToPath } from 'node:url';
import type { Config } from './config.ts';
import { openMovieDatabase } from './data/open-movie-database.ts';
import { SqliteMovieReader } from './data/sqlite-movie-reader.ts';
import { createHonoRequestHandler } from './http/hono/hono-request-handler.ts';
import { NodeHttpServer } from './http/hono/node-http-server.ts';
import type { RunningServer } from './http/http-server.ts';
import type { Logger } from './http/logger.ts';
import { MovieListEndpoint } from './http/movie-list-endpoint.ts';

const MIGRATIONS_FOLDER = fileURLToPath(new URL('../migrations', import.meta.url));

/** Creates the concrete parts and connects them. */
export async function startServer(config: Config, logger: Logger): Promise<RunningServer> {
  const database = openMovieDatabase(config.databasePath, MIGRATIONS_FOLDER);
  const endpoints = [new MovieListEndpoint(new SqliteMovieReader(database))];
  const server = new NodeHttpServer(createHonoRequestHandler(endpoints, logger), logger);
  const running = await server.listen(config.port);
  return {
    port: running.port,
    close: async () => {
      await running.close();
      database.close();
    },
  };
}
