import type { JumpScare, JumpScareType } from '../../domain/jump-scare.ts';
import type { Movie } from '../../domain/movie.ts';

/** One jump scare with its movie, or a movie without jump scares. */
export interface MovieRow {
  readonly id: string;
  readonly title: string;
  readonly director: string | null;
  readonly year: number | null;
  readonly runtime_seconds: number | null;
  /** Null when the movie has no jump scares. */
  readonly time_seconds: number | null;
  readonly type: JumpScareType | null;
  readonly description: string | null;
}

export function toMovies(rows: readonly MovieRow[]): readonly Movie[] {
  const rowsByMovie = Map.groupBy(rows, (row) => row.id);
  return [...rowsByMovie.values()].flatMap(toMovie);
}

function toMovie(rows: readonly MovieRow[]): readonly Movie[] {
  return rows.slice(0, 1).map((row) => ({
    id: row.id,
    title: row.title,
    director: row.director,
    year: row.year,
    runtimeSeconds: row.runtime_seconds,
    jumpScares: rows.flatMap(toJumpScares),
  }));
}

function toJumpScares(row: MovieRow): readonly JumpScare[] {
  if (row.time_seconds === null) return [];
  return [{ timeSeconds: row.time_seconds, type: row.type, description: row.description }];
}
