import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { type MovieFile, readMovieFile } from '../../../../scripts/import/json/read-movie-file.ts';
import { createTemporaryFolder } from '../../../support/temporary-folder.ts';

const source = { id: 'test', name: 'Test' };

function read(movies: readonly unknown[]): MovieFile {
  const path = join(createTemporaryFolder(), 'movies.json');
  writeFileSync(path, JSON.stringify({ source, movies }));
  return readMovieFile(path);
}

test('reads the source and the movies', () => {
  const scares = [{ time: '0:34:28', type: 'minor', description: 'A cat' }, { time: '1:00:00' }];
  const alien = { id: 'tmdb-348', title: 'Alien', year: '1979', runtime: '1:57:00' };
  expect(read([{ ...alien, jumpScares: scares }])).toEqual({
    problems: [],
    source: { ...source, url: null },
    movies: [
      {
        id: 'tmdb-348',
        title: 'Alien',
        director: null,
        year: 1979,
        runtimeSeconds: 7020,
        jumpScares: [
          { timeSeconds: 2068, type: 'minor', description: 'A cat' },
          { timeSeconds: 3600, type: null, description: null },
        ],
      },
    ],
  });
});

test('lists every problem with its place', () => {
  const scare = { time: '5', type: 'huge', descripton: 'A cat' };
  const movie = { id: '348', title: 'Alien', year: '79', runtime: '0:00:00', jumpScares: [scare] };
  expect(read([movie, { id: 'tmdb-1', title: 5, jumpScares: [{}] }]).problems).toEqual([
    'movies.json > Alien: id must look like tmdb-348, but it is "348"',
    'movies.json > Alien: year must be a year with four digits, but it is "79"',
    'movies.json > Alien: runtime must be h:mm:ss and more than 0:00:00, but it is "0:00:00"',
    'movies.json > Alien > 5: unknown field "descripton"',
    'movies.json > Alien > 5: time must be h:mm:ss, but it is "5"',
    'movies.json > Alien > 5: type must be "major" or "minor", but it is "huge"',
    'movies.json > movies 2: title must be text',
    'movies.json > movies 2 > jumpScares 1: time is missing',
  ]);
});

test('reports values that are not objects or lists', () => {
  expect(read(['x']).problems).toContain('movies.json > movies 1: must be an object');
  expect(read([{ id: 'tmdb-1', title: 'A' }]).problems).toEqual([
    'movies.json > A: jumpScares must be a list',
  ]);
});

test('says which file is missing', () => {
  expect(() => readMovieFile('/missing.json')).toThrow("Can't read /missing.json");
});
