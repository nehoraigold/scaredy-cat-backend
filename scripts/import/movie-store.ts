import type { Movie } from '../../src/domain/movie.ts';
import type { MovieReader } from '../../src/domain/movie-reader.ts';
import type { MovieSource } from './movie-source.ts';

export interface MovieStore extends MovieReader {
  /** Adds the movies, or replaces the ones with the same ID: all of them, or none if one fails. */
  save(source: MovieSource, movies: readonly Movie[]): Promise<void>;
}
