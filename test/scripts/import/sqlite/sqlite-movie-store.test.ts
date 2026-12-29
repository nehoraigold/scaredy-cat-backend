import { expect, test } from 'vitest';
import { SqliteMovieStore } from '../../../../scripts/import/sqlite/sqlite-movie-store.ts';
import { createDatabase } from '../../../support/database.ts';
import { movieWith } from '../../../support/movies.ts';

const source = { id: 'new', name: 'New', url: 'https://example.com/' };
const movie = movieWith({
  director: 'Someone',
  year: 1979,
  runtimeSeconds: 60,
  jumpScares: [{ timeSeconds: 5, type: 'major', description: 'A cat' }],
});

test('replaces a saved movie and its scares, and leaves the others', async () => {
  const store = new SqliteMovieStore(createDatabase());
  const other = movieWith({ id: 'tmdb-2', jumpScares: movie.jumpScares });
  await store.save(source, [movie, other]);
  const changed = movieWith({
    title: 'Renamed',
    jumpScares: [{ timeSeconds: 7, type: null, description: null }],
  });
  await store.save(source, [changed]);
  expect(await store.readAll()).toEqual([changed, other]);
});

test('saves nothing if one movie fails', async () => {
  const database = createDatabase();
  const store = new SqliteMovieStore(database);
  const invalid = movieWith({ id: 'tmdb-2', title: '' });
  await expect(store.save(source, [movie, invalid])).rejects.toThrow(/constraint failed/);
  expect(await store.readAll()).toEqual([]);
  expect(database.prepare("SELECT * FROM sources WHERE id = 'new'").all()).toEqual([]);
});
