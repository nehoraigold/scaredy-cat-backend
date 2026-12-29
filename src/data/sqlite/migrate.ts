import type { DatabaseSync } from 'node:sqlite';
import { inTransaction } from './in-transaction.ts';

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
  inTransaction(database, () => {
    applyPending(database, migrations);
  });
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
