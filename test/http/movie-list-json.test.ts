import { expect, test } from 'vitest';
import type { Movie } from '../../src/domain/movie.ts';
import { toMovieListJson } from '../../src/http/movie-list-json.ts';
import { movieWith } from '../support/movies.ts';

function sent(movies: readonly Movie[]): unknown {
  return JSON.parse(JSON.stringify(toMovieListJson(movies)));
}

test('sends every field in the format the app reads', () => {
  const movie: Movie = {
    id: 'tmdb-348',
    title: 'Alien',
    director: 'Ridley Scott',
    year: 1979,
    runtimeSeconds: 7020,
    jumpScares: [{ timeSeconds: 2068, type: 'minor', description: 'It springs at Kane' }],
  };
  expect(sent([movie])).toStrictEqual({
    movies: [
      {
        id: 'tmdb-348',
        title: 'Alien',
        director: 'Ridley Scott',
        year: '1979',
        runtime: '1:57:00',
        jumpScares: [{ time: '0:34:28', type: 'minor', description: 'It springs at Kane' }],
      },
    ],
  });
});

test('leaves out unknown fields', () => {
  const jumpScares = [{ timeSeconds: 5, type: null, description: null }];
  expect(sent([movieWith({ jumpScares })])).toStrictEqual({
    movies: [{ id: 'tmdb-1', title: 'A Movie', jumpScares: [{ time: '0:00:05' }] }],
  });
});

test('sorts movies by title', () => {
  const movies = ['Us', 'The Babadook'].map((title) => movieWith({ title }));
  expect(toMovieListJson(movies).movies.map(({ title }) => title)).toEqual(['The Babadook', 'Us']);
});

test('sends an empty list when there are no movies', () => {
  expect(sent([])).toStrictEqual({ movies: [] });
});
