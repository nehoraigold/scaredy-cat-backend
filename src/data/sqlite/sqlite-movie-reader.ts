import type { DatabaseSync } from 'node:sqlite';
import type { Movie } from '../../domain/movie.ts';
import type { MovieReader } from '../../domain/movie-reader.ts';
import { type MovieRow, toMovies } from './movie-rows.ts';

// One query, so an import that runs at the same time can't cause a mix of old and new data.
const SELECT_MOVIES = `
  SELECT
    movies.id, movies.title, movies.director, movies.year, movies.runtime_seconds,
    jump_scares.time_seconds, jump_scares.type, jump_scares.description
  FROM movies
  LEFT JOIN jump_scares ON jump_scares.movie_id = movies.id
  ORDER BY movies.id, jump_scares.time_seconds, jump_scares.id
`;

export class SqliteMovieReader implements MovieReader {
  readonly #database: DatabaseSync;

  constructor(database: DatabaseSync) {
    this.#database = database;
  }

  // Async so that a failed query rejects the promise instead of throwing.
  // eslint-disable-next-line @typescript-eslint/require-await
  async readAll(): Promise<readonly Movie[]> {
    // The cast is safe because the tables are STRICT and check their values.
    const rows = this.#database.prepare(SELECT_MOVIES).all() as unknown as readonly MovieRow[];
    return toMovies(rows);
  }
}
