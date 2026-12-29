import type { Movie } from '../../../src/domain/movie.ts';
import { checkMovies } from './check-movies.ts';
import { isSameMovie } from './is-same-movie.ts';

export interface ImportPlan {
  /** If there are any, nothing may be saved. */
  readonly problems: readonly string[];
  readonly warnings: readonly string[];
  readonly added: readonly Movie[];
  readonly updated: readonly Movie[];
  readonly unchanged: readonly Movie[];
  /** Stored movies that the file doesn't have. They stay as they are. */
  readonly kept: readonly Movie[];
}

export function planImport(movies: readonly Movie[], stored: readonly Movie[]): ImportPlan {
  return { ...checkMovies(movies), ...compare(movies, stored) };
}

function compare(
  movies: readonly Movie[],
  stored: readonly Movie[],
): Pick<ImportPlan, 'added' | 'updated' | 'unchanged' | 'kept'> {
  const storedById = new Map(stored.map((movie) => [movie.id, movie]));
  const ids = new Set(movies.map(({ id }) => id));
  const isUnchanged = (movie: Movie): boolean => {
    const before = storedById.get(movie.id);
    return before !== undefined && isSameMovie(before, movie);
  };
  return {
    added: movies.filter(({ id }) => !storedById.has(id)),
    updated: movies.filter((movie) => storedById.has(movie.id) && !isUnchanged(movie)),
    unchanged: movies.filter(isUnchanged),
    kept: stored.filter(({ id }) => !ids.has(id)),
  };
}
