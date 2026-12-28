import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { migrate } from './migrate.ts';
import { readMigrations } from './migration-files.ts';

// Long enough for an import that's running at the same time to finish writing.
const LOCK_TIMEOUT_MS = 5000;

/** Creates or updates the database, then opens it so that it can only be read. */
export function openMovieDatabase(path: string, migrationsFolder: string): DatabaseSync {
  mkdirSync(dirname(path), { recursive: true });
  const writable = new DatabaseSync(path, { timeout: LOCK_TIMEOUT_MS });
  try {
    migrate(writable, readMigrations(migrationsFolder));
  } finally {
    writable.close();
  }
  return new DatabaseSync(path, { readOnly: true, timeout: LOCK_TIMEOUT_MS });
}
