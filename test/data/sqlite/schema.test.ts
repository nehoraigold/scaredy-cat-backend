import { expect, test } from 'vitest';
import { createDatabase } from '../../support/database.ts';

const ADD_MOVIE = "INSERT INTO movies VALUES ('tmdb-1', 'A Movie', NULL, 1979, 60, 'test')";
const ADD_SCARE = `INSERT INTO jump_scares (movie_id, time_seconds, type, source_id)
  VALUES ('tmdb-1', 5, 'major', 'test')`;

test.each([
  ['a duplicate movie ID', ADD_MOVIE],
  ['a movie without a source', "INSERT INTO movies (id, title) VALUES ('tmdb-2', 'B')"],
  ['a movie with an unknown source', ADD_MOVIE.replace('tmdb-1', 'tmdb-2').replace('test', 'typo')],
  ['a runtime of zero', ADD_MOVIE.replace('tmdb-1', 'tmdb-2').replace('60', '0')],
  ['a year that is not a number', ADD_MOVIE.replace('tmdb-1', 'tmdb-2').replace('1979', "'x'")],
  ['a scare for a missing movie', ADD_SCARE.replace('tmdb-1', 'tmdb-2')],
  ['a scare with an unknown source', ADD_SCARE.replace("'test'", "'typo'")],
  ['a scare with an unknown type', ADD_SCARE.replace('major', 'huge')],
  ['a scare before the movie starts', ADD_SCARE.replace('5', '-1')],
])('rejects %s', (_, sql) => {
  const database = createDatabase();
  database.exec(ADD_MOVIE);
  expect(() => {
    database.exec(sql);
  }).toThrow(/constraint failed|cannot store/);
});

test('deleting a movie deletes its jump scares', () => {
  const database = createDatabase();
  database.exec(`${ADD_MOVIE}; ${ADD_SCARE}; DELETE FROM movies`);
  expect(database.prepare('SELECT * FROM jump_scares').all()).toEqual([]);
});
