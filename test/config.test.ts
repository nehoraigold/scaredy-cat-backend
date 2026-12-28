import { expect, test } from 'vitest';
import { readConfig } from '../src/config.ts';

test('has defaults', () => {
  const { port, databasePath } = readConfig({});
  expect(port).toBe(8787);
  expect(databasePath).toMatch(/\/data\/scaredy-cat\.sqlite$/);
});

test('reads the settings', () => {
  const config = readConfig({ PORT: '3000', DATABASE_PATH: '/somewhere/movies.sqlite' });
  expect(config).toEqual({ port: 3000, databasePath: '/somewhere/movies.sqlite' });
});

test.each(['', 'abc', '-1', '80.5', '65536'])('rejects the port "%s"', (PORT) => {
  expect(() => readConfig({ PORT })).toThrow(/PORT must be a number/);
});
