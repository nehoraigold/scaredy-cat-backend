import type { DatabaseSync } from 'node:sqlite';

/** Makes all of the changes, or none if one fails. */
export function inTransaction(database: DatabaseSync, change: () => void): void {
  // Takes the write lock first, so two processes can't make the same change.
  database.exec('BEGIN IMMEDIATE');
  try {
    change();
    database.exec('COMMIT');
  } catch (error) {
    // SQLite has already rolled back after some errors, such as a full disk.
    if (database.isTransaction) database.exec('ROLLBACK');
    throw error;
  }
}
