import type { Movie } from './movie.ts';

export interface MovieReader {
  /** Returns every movie, in no particular order. */
  readAll(): Promise<readonly Movie[]>;
}
