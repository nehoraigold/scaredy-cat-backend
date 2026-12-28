import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { backup, DatabaseSync } from 'node:sqlite';
import type { BackupFolder } from './backup-folder.ts';

const FINGERPRINT_LENGTH = 8;

/** Does nothing if there's no database yet, or if the newest backup is the same. */
export async function backUpDatabase(
  databasePath: string,
  folder: BackupFolder,
  now: Date,
): Promise<void> {
  if (!existsSync(databasePath)) return;
  const temporaryFolder = mkdtempSync(join(tmpdir(), 'scaredy-cat-backup-'));
  try {
    const snapshot = join(temporaryFolder, 'snapshot.sqlite');
    await copyDatabase(databasePath, snapshot);
    folder.add(snapshot, fingerprint(snapshot), now);
  } finally {
    rmSync(temporaryFolder, { recursive: true });
  }
}

// Copying the file directly could catch it in the middle of a change.
async function copyDatabase(from: string, to: string): Promise<void> {
  const database = new DatabaseSync(from, { readOnly: true });
  try {
    await backup(database, to);
  } finally {
    database.close();
  }
}

function fingerprint(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, FINGERPRINT_LENGTH);
}
