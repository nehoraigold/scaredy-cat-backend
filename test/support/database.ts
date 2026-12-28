import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { migrate } from '../../src/data/sqlite/migrate.ts';
import { readMigrations } from '../../src/data/sqlite/migration-files.ts';

export const migrationsFolder = fileURLToPath(new URL('../../migrations', import.meta.url));
export const migrations = readMigrations(migrationsFolder);

/** An in-memory database with the real schema and one source, `test`. */
export function createDatabase(): DatabaseSync {
  const database = new DatabaseSync(':memory:');
  migrate(database, migrations);
  database.exec("INSERT INTO sources (id, name) VALUES ('test', 'Test')");
  return database;
}
