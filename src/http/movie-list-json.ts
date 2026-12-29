import type { JumpScare, JumpScareType } from '../domain/jump-scare.ts';
import type { Movie } from '../domain/movie.ts';
import { sortByTitle } from '../domain/sort-by-title.ts';
import { formatClockTime } from '../domain/clock-time.ts';

/** The `GET /v1/movies` response, documented in `docs/API.md`. */
export interface MovieListJson {
  readonly movies: readonly MovieJson[];
}

// `undefined` fields are left out of the JSON.
interface MovieJson {
  readonly id: string;
  readonly title: string;
  readonly director: string | undefined;
  readonly year: string | undefined;
  readonly runtime: string | undefined;
  readonly jumpScares: readonly JumpScareJson[];
}

interface JumpScareJson {
  readonly time: string;
  readonly type: JumpScareType | undefined;
  readonly description: string | undefined;
}

export function toMovieListJson(movies: readonly Movie[]): MovieListJson {
  return { movies: sortByTitle(movies).map(toMovieJson) };
}

function toMovieJson(movie: Movie): MovieJson {
  return {
    id: movie.id,
    title: movie.title,
    director: movie.director ?? undefined,
    year: movie.year?.toString(),
    runtime: movie.runtimeSeconds === null ? undefined : formatClockTime(movie.runtimeSeconds),
    jumpScares: movie.jumpScares.map(toJumpScareJson),
  };
}

function toJumpScareJson(scare: JumpScare): JumpScareJson {
  return {
    time: formatClockTime(scare.timeSeconds),
    type: scare.type ?? undefined,
    description: scare.description ?? undefined,
  };
}
