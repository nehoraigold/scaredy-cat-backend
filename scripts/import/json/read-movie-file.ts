import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import type { Movie } from '../../../src/domain/movie.ts';
import type { MovieSource } from '../movie-source.ts';
import { SetupProblem } from '../../../src/setup-problem.ts';
import { JsonFields } from './json-fields.ts';
import { readMovie } from './movie-fields.ts';

export interface MovieFile {
  readonly source: MovieSource;
  readonly movies: readonly Movie[];
  /** If there are any, the source and movies are incomplete. */
  readonly problems: readonly string[];
}

export function readMovieFile(path: string): MovieFile {
  const problems: string[] = [];
  const file = new JsonFields(readJson(path), basename(path), problems);
  const source = readSource(file.object('source'));
  const movies = file.list('movies').map(readMovie);
  return { source, movies, problems };
}

function readSource(fields: JsonFields): MovieSource {
  return { id: fields.text('id'), name: fields.text('name'), url: fields.optionalText('url') };
}

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    throw new SetupProblem(`Can't read ${path}: ${String(error)}`);
  }
}
