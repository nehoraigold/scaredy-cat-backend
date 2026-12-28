import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, onTestFinished, test } from 'vitest';
import { openMovieDatabase } from '../../../src/data/sqlite/open-movie-database.ts';
import { migrationsFolder } from '../../support/database.ts';

test('the opened database can be read but not changed', () => {
  const folder = mkdtempSync(join(tmpdir(), 'scaredy-cat-'));
  const database = openMovieDatabase(join(folder, 'movies.sqlite'), migrationsFolder);
  onTestFinished(() => {
    database.close();
    rmSync(folder, { recursive: true });
  });
  expect(database.prepare('SELECT * FROM movies').all()).toEqual([]);
  expect(() => {
    database.exec('DELETE FROM movies');
  }).toThrow(/readonly database/);
});
