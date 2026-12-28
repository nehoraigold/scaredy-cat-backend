import { fileURLToPath } from 'node:url';
import { type Config, readConfig } from './config.ts';
import { backUpDatabase } from './data/sqlite/back-up-database.ts';
import { BackupFolder } from './data/sqlite/backup-folder.ts';
import { openMovieDatabase } from './data/sqlite/open-movie-database.ts';
import { SqliteMovieReader } from './data/sqlite/sqlite-movie-reader.ts';
import type { MovieReader } from './domain/movie-reader.ts';
import { LineLogger } from './http/line-logger.ts';
import { SetupProblem } from './setup-problem.ts';
import { findTailscale } from './sharing/tailscale/find-tailscale.ts';
import { shareUntil } from './sharing/share-until.ts';
import { TailscaleShare } from './sharing/tailscale/tailscale-share.ts';
import { startServer } from './start-server.ts';
import { waitForStopSignal } from './stop-signal.ts';

const MIGRATIONS_FOLDER = fileURLToPath(new URL('../migrations', import.meta.url));
const SHARE_FLAG = '--share';

const logger = new LineLogger({
  writeInfo: (line) => process.stdout.write(line),
  writeError: (line) => process.stderr.write(line),
  now: () => new Date(),
});

async function main(config: Config): Promise<void> {
  const { databasePath, backupFolder } = config;
  await backUpDatabase(databasePath, new BackupFolder(backupFolder), new Date());
  const database = openMovieDatabase(databasePath, MIGRATIONS_FOLDER);
  try {
    logger.info(`Using the database ${databasePath}`);
    await serve(config, new SqliteMovieReader(database));
  } finally {
    database.close();
  }
}

async function serve({ address }: Config, movies: MovieReader): Promise<void> {
  const stopRequested = waitForStopSignal();
  const server = await startServer(address, movies, logger);
  try {
    logger.info(`Serving at http://${address.host}:${String(server.port)}/v1/movies`);
    if (process.argv.includes(SHARE_FLAG)) await share(server.port, stopRequested);
    else await stopRequested;
  } finally {
    await server.close();
  }
}

async function share(port: number, stopRequested: Promise<void>): Promise<void> {
  const active = await new TailscaleShare(findTailscale()).start(port);
  logger.info(`Sharing with your Tailscale network at ${active.url}/v1/movies`);
  await shareUntil(stopRequested, active);
}

try {
  await main(readConfig(process.env));
} catch (error) {
  if (!(error instanceof SetupProblem)) throw error;
  process.stderr.write(`\n${error.message}\n`);
  process.exitCode = 1;
}
