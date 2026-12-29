import type { DatabaseSync } from 'node:sqlite';
import type { Movie } from '../../../src/domain/movie.ts';
import type { MovieReader } from '../../../src/domain/movie-reader.ts';
import type { MovieSource } from '../movie-source.ts';
import type { MovieStore } from '../movie-store.ts';
import { inTransaction } from '../../../src/data/sqlite/in-transaction.ts';
import { SqliteMovieReader } from '../../../src/data/sqlite/sqlite-movie-reader.ts';

const SAVE_SOURCE = `
  INSERT INTO sources (id, name, url) VALUES (?, ?, ?)
  ON CONFLICT (id) DO UPDATE SET name = excluded.name, url = excluded.url
`;
const SAVE_MOVIE = `
  INSERT INTO movies (id, title, director, year, runtime_seconds, source_id)
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT (id) DO UPDATE SET
    title = excluded.title, director = excluded.director, year = excluded.year,
    runtime_seconds = excluded.runtime_seconds, source_id = excluded.source_id
`;
const DELETE_SCARES = 'DELETE FROM jump_scares WHERE movie_id = ?';
const ADD_SCARE = `
  INSERT INTO jump_scares (movie_id, time_seconds, type, description, source_id)
  VALUES (?, ?, ?, ?, ?)
`;

export class SqliteMovieStore implements MovieStore {
  readonly #database: DatabaseSync;
  readonly #reader: MovieReader;

  constructor(database: DatabaseSync) {
    this.#database = database;
    this.#reader = new SqliteMovieReader(database);
  }

  readAll(): Promise<readonly Movie[]> {
    return this.#reader.readAll();
  }

  // Async so that a failed change rejects the promise instead of throwing.
  // eslint-disable-next-line @typescript-eslint/require-await
  async save(source: MovieSource, movies: readonly Movie[]): Promise<void> {
    inTransaction(this.#database, () => {
      this.#database.prepare(SAVE_SOURCE).run(source.id, source.name, source.url);
      this.#saveMovies(source.id, movies);
      this.#replaceScares(source.id, movies);
    });
  }

  #saveMovies(sourceId: string, movies: readonly Movie[]): void {
    const save = this.#database.prepare(SAVE_MOVIE);
    for (const { id, title, director, year, runtimeSeconds } of movies) {
      save.run(id, title, director, year, runtimeSeconds, sourceId);
    }
  }

  #replaceScares(sourceId: string, movies: readonly Movie[]): void {
    const deleteAll = this.#database.prepare(DELETE_SCARES);
    const add = this.#database.prepare(ADD_SCARE);
    for (const { id, jumpScares } of movies) {
      deleteAll.run(id);
      for (const { timeSeconds, type, description } of jumpScares) {
        add.run(id, timeSeconds, type, description, sourceId);
      }
    }
  }
}
