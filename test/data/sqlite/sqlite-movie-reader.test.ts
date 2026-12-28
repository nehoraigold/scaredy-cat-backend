import { expect, test } from 'vitest';
import { SqliteMovieReader } from '../../../src/data/sqlite/sqlite-movie-reader.ts';
import { createDatabase } from '../../support/database.ts';

test('returns nothing from an empty database', async () => {
  expect(await new SqliteMovieReader(createDatabase()).readAll()).toEqual([]);
});

test('reads each movie with its own jump scares, in time order', async () => {
  const database = createDatabase();
  database.exec(`
    INSERT INTO movies VALUES
      ('tmdb-1', 'First', 'Someone', 1979, 7020, 'test'),
      ('tmdb-2', 'Second', NULL, NULL, NULL, 'test');
    INSERT INTO jump_scares (movie_id, time_seconds, type, description, source_id) VALUES
      ('tmdb-1', 90, 'major', 'A cat', 'test'),
      ('tmdb-2', 30, NULL, NULL, 'test'),
      ('tmdb-1', 0, 'minor', NULL, 'test');
  `);

  expect(await new SqliteMovieReader(database).readAll()).toEqual([
    {
      id: 'tmdb-1',
      title: 'First',
      director: 'Someone',
      year: 1979,
      runtimeSeconds: 7020,
      jumpScares: [
        { timeSeconds: 0, type: 'minor', description: null },
        { timeSeconds: 90, type: 'major', description: 'A cat' },
      ],
    },
    {
      id: 'tmdb-2',
      title: 'Second',
      director: null,
      year: null,
      runtimeSeconds: null,
      jumpScares: [{ timeSeconds: 30, type: null, description: null }],
    },
  ]);
});

test('includes a movie without jump scares', async () => {
  const database = createDatabase();
  database.exec("INSERT INTO movies VALUES ('tmdb-1', 'Calm', NULL, NULL, NULL, 'test')");
  const movies = await new SqliteMovieReader(database).readAll();
  expect(movies.map(({ jumpScares }) => jumpScares)).toEqual([[]]);
});

test('rejects when the query fails', async () => {
  const database = createDatabase();
  database.close();
  await expect(new SqliteMovieReader(database).readAll()).rejects.toThrow();
});
