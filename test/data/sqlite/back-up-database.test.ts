import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, test } from 'vitest';
import { backUpDatabase } from '../../../src/data/sqlite/back-up-database.ts';
import { BackupFolder } from '../../../src/data/sqlite/backup-folder.ts';
import { createTemporaryFolder } from '../../support/temporary-folder.ts';

const FIRST_DAY = Date.UTC(2026, 0, 1, 12, 30, 5);
const DAY_MS = 86_400_000;

function createSetup() {
  const folder = createTemporaryFolder();
  const databasePath = join(folder, 'movies.sqlite');
  const backups = join(folder, 'backups');
  return {
    backups,
    write: (sql: string) => {
      const database = new DatabaseSync(databasePath);
      database.exec(sql);
      database.close();
    },
    backUp: (day = 0) =>
      backUpDatabase(databasePath, new BackupFolder(backups), new Date(FIRST_DAY + day * DAY_MS)),
  };
}

test('makes a backup that can be opened', async () => {
  const { backups, write, backUp } = createSetup();
  write("CREATE TABLE notes (text); INSERT INTO notes VALUES ('kept')");
  await backUp();

  const names = readdirSync(backups);
  expect(names).toEqual([expect.stringMatching(/^2026-01-01T12-30-05Z-[0-9a-f]{8}\.sqlite$/)]);
  const copy = new DatabaseSync(join(backups, names.join()), { readOnly: true });
  expect(copy.prepare('SELECT text FROM notes').get()).toEqual({ text: 'kept' });
  copy.close();
});

test('does nothing when there is no database yet', async () => {
  const { backups, backUp } = createSetup();
  await backUp();
  expect(() => readdirSync(backups)).toThrow(/ENOENT/);
});

test('makes a new backup only after a change', async () => {
  const { backups, write, backUp } = createSetup();
  write('CREATE TABLE notes (text)');
  await backUp(0);
  await backUp(1);
  expect(readdirSync(backups)).toHaveLength(1);

  write("INSERT INTO notes VALUES ('new')");
  await backUp(2);
  expect(readdirSync(backups)).toHaveLength(2);
});

test('keeps the newest 10 backups and never touches other files', async () => {
  const { backups, write, backUp } = createSetup();
  mkdirSync(backups);
  writeFileSync(join(backups, '2020 my own copy.sqlite'), '');
  write('CREATE TABLE notes (text)');
  for (let day = 0; day < 12; day++) {
    write("INSERT INTO notes VALUES ('another')");
    await backUp(day);
  }

  const names = readdirSync(backups).sort();
  expect(names).toHaveLength(11);
  expect(names[0]).toBe('2020 my own copy.sqlite');
  expect(names[1]).toMatch(/^2026-01-03/);
  expect(names[10]).toMatch(/^2026-01-12/);
});

test('says how to fix it when iCloud Drive is off', async () => {
  const folder = createTemporaryFolder();
  const databasePath = join(folder, 'movies.sqlite');
  new DatabaseSync(databasePath).close();
  const missing = new BackupFolder(join(folder, 'no-icloud', 'backups'));
  await expect(backUpDatabase(databasePath, missing, new Date())).rejects.toThrow(
    /Turn on iCloud Drive/,
  );
});
