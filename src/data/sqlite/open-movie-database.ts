import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { migrate } from './migrate.ts';
import { readMigrations } from './migration-files.ts';

// Long enough for an import that's running at the same time to finish writing.
const LOCK_TIMEOUT_MS = 5000;

/** For the server, which never changes the movies. */
export function openMovieDatabase(path: string, migrationsFolder: string): DatabaseSync {
  openWritableMovieDatabase(path, migrationsFolder).close();
  return new DatabaseSync(path, { readOnly: true, timeout: LOCK_TIMEOUT_MS });
}

export function openWritableMovieDatabase(path: string, migrationsFolder: string): DatabaseSync {
  mkdirSync(dirname(path), { recursive: true });
  const database = new DatabaseSync(path, { timeout: LOCK_TIMEOUT_MS });
  try {
    migrate(database, readMigrations(migrationsFolder));
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}
