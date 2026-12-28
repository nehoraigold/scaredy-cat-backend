import type { DatabaseSync } from 'node:sqlite';

export interface Migration {
  readonly name: string;
  readonly sql: string;
}

const CREATE_HISTORY = `
  CREATE TABLE IF NOT EXISTS applied_migrations (
    name TEXT PRIMARY KEY NOT NULL,
    applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) STRICT
`;

/** Applies the migrations that haven't run yet: all of them, or none if one fails. */
export function migrate(database: DatabaseSync, migrations: readonly Migration[]): void {
  // Takes the write lock first, so two processes can't apply the same migration.
  database.exec('BEGIN IMMEDIATE');
  try {
    applyPending(database, migrations);
    database.exec('COMMIT');
  } catch (error) {
    // SQLite has already rolled back after some errors, such as a full disk.
    if (database.isTransaction) database.exec('ROLLBACK');
    throw error;
  }
}

function applyPending(database: DatabaseSync, migrations: readonly Migration[]): void {
  database.exec(CREATE_HISTORY);
  const isApplied = database.prepare('SELECT 1 FROM applied_migrations WHERE name = ?');
  const record = database.prepare('INSERT INTO applied_migrations (name) VALUES (?)');
  for (const { name, sql } of migrations) {
    if (isApplied.get(name) !== undefined) continue;
    database.exec(sql);
    record.run(name);
  }
}
