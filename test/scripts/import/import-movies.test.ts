import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { SqliteMovieStore } from '../../../scripts/import/sqlite/sqlite-movie-store.ts';
import { importMovies } from '../../../scripts/import/import-movies.ts';
import { summarizeImport } from '../../../scripts/import/import-summary.ts';
import { createDatabase } from '../../support/database.ts';
import { createTemporaryFolder } from '../../support/temporary-folder.ts';

const scare = { time: '0:00:05', type: 'major', description: 'A cat' };
const alien = { id: 'tmdb-348', title: 'Alien', runtime: '1:57:00', jumpScares: [scare] };
const jaws = { id: 'tmdb-578', title: 'Jaws', jumpScares: [] };

function fileWith(...movies: readonly unknown[]): string {
  const path = join(createTemporaryFolder(), 'movies.json');
  writeFileSync(path, JSON.stringify({ source: { id: 'site', name: 'Site' }, movies }));
  return path;
}

test('importing the same file twice changes nothing', async () => {
  const store = new SqliteMovieStore(createDatabase());
  await importMovies(fileWith(alien, jaws), store);
  const before = await store.readAll();
  expect(summarizeImport(await importMovies(fileWith(alien, jaws), store))).toBe(
    'Movies added: 0, updated: 0, skipped because nothing changed: 2',
  );
  expect(await store.readAll()).toEqual(before);
});

test('importing an edited file updates the movie, and keeps and lists a missing one', async () => {
  const store = new SqliteMovieStore(createDatabase());
  await importMovies(fileWith(alien, jaws), store);
  const edited = { ...alien, jumpScares: [{ ...scare, time: '0:00:06' }] };
  const summary = summarizeImport(await importMovies(fileWith(edited), store));
  expect(summary).toContain('- Jaws (tmdb-578)');
  expect(summary).toContain('updated: 1');
  expect(await store.readAll()).toMatchObject([
    { title: 'Alien', jumpScares: [{ timeSeconds: 6, type: 'major', description: 'A cat' }] },
    { title: 'Jaws' },
  ]);
});

test.each([
  ['a wrong value', { ...jaws, year: 'x' }],
  [
    'a scare long after the end',
    { ...jaws, runtime: '0:01:00', jumpScares: [{ time: '9:00:00' }] },
  ],
])('%s leaves the database unchanged and is listed', async (_, invalid) => {
  const store = new SqliteMovieStore(createDatabase());
  await importMovies(fileWith(alien), store);
  const before = await store.readAll();
  const importing = importMovies(fileWith({ ...alien, year: '1979' }, invalid), store);
  await expect(importing).rejects.toThrow(/Nothing was imported[^]*Jaws/);
  expect(await store.readAll()).toEqual(before);
});
