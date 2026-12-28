import type { Movie } from '../../src/domain/movie.ts';

export function movieWith(fields: Partial<Movie>): Movie {
  return {
    id: 'tmdb-1',
    title: 'A Movie',
    director: null,
    year: null,
    runtimeSeconds: null,
    jumpScares: [],
    ...fields,
  };
}
