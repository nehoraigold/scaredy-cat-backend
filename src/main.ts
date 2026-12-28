import { fileURLToPath } from 'node:url';
import { readConfig } from './config.ts';
import { openMovieDatabase } from './data/open-movie-database.ts';
import { SqliteMovieReader } from './data/sqlite-movie-reader.ts';
import { LineLogger } from './http/line-logger.ts';
import { startServer } from './start-server.ts';

const MIGRATIONS_FOLDER = fileURLToPath(new URL('../migrations', import.meta.url));

const logger = new LineLogger({
  writeInfo: (line) => process.stdout.write(line),
  writeError: (line) => process.stderr.write(line),
  now: () => new Date(),
});
const { address, databasePath } = readConfig(process.env);
const database = openMovieDatabase(databasePath, MIGRATIONS_FOLDER);
const server = await startServer(address, new SqliteMovieReader(database), logger);
logger.info(`Serving ${databasePath} at http://${address.host}:${String(server.port)}/v1/movies`);

async function stop(): Promise<void> {
  await server.close();
  database.close();
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void stop());
}
