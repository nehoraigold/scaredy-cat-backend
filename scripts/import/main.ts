import { MIGRATIONS_FOLDER, readConfig } from '../../src/config.ts';
import { backUpDatabase } from '../../src/data/sqlite/back-up-database.ts';
import { BackupFolder } from '../../src/data/sqlite/backup-folder.ts';
import { openWritableMovieDatabase } from '../../src/data/sqlite/open-movie-database.ts';
import { SqliteMovieStore } from './sqlite/sqlite-movie-store.ts';
import { importMovies } from './import-movies.ts';
import { summarizeImport } from './import-summary.ts';
import { runCommand } from '../../src/run-command.ts';
import { SetupProblem } from '../../src/setup-problem.ts';

async function main(moviesPath: string): Promise<void> {
  const { databasePath, backupFolder } = readConfig(process.env);
  await backUpDatabase(databasePath, new BackupFolder(backupFolder), new Date());
  const database = openWritableMovieDatabase(databasePath, MIGRATIONS_FOLDER);
  try {
    const plan = await importMovies(moviesPath, new SqliteMovieStore(database));
    process.stdout.write(`\n${summarizeImport(plan)}\n`);
  } finally {
    database.close();
  }
}

function readMoviesPath(path: string | undefined): string {
  if (path === undefined) throw new SetupProblem('Usage: npm run import -- <movies.json>');
  return path;
}

await runCommand(() => main(readMoviesPath(process.argv[2])));
