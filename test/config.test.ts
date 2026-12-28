import { expect, test } from 'vitest';
import { readConfig } from '../src/config.ts';

test('has defaults', () => {
  const { address, databasePath, backupFolder } = readConfig({});
  expect(address).toEqual({ host: '127.0.0.1', port: 8787 });
  expect(databasePath).toMatch(/\/Library\/Application Support\/ScaredyCat\/scaredy-cat\.sqlite$/);
  expect(backupFolder).toMatch(/\/com~apple~CloudDocs\/ScaredyCat Backups$/);
});

test('reads the settings', () => {
  const config = readConfig({
    PORT: '3000',
    DATABASE_PATH: '/somewhere/movies.sqlite',
    BACKUP_FOLDER: '/backups',
  });
  expect(config).toEqual({
    address: { host: '127.0.0.1', port: 3000 },
    databasePath: '/somewhere/movies.sqlite',
    backupFolder: '/backups',
  });
});

test.each(['', 'abc', '-1', '80.5', '65536'])('rejects the port "%s"', (PORT) => {
  expect(() => readConfig({ PORT })).toThrow(/PORT must be a number/);
});
