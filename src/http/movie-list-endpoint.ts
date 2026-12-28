import type { MovieReader } from '../domain/movie-reader.ts';
import type { Endpoint } from './endpoint.ts';
import { toMovieListJson } from './movie-list-json.ts';

// Clients may keep the list, but must check that it's current before using it.
const HEADERS = { 'Cache-Control': 'no-cache' };

export class MovieListEndpoint implements Endpoint {
  readonly path = '/v1/movies';
  readonly #reader: MovieReader;

  constructor(reader: MovieReader) {
    this.#reader = reader;
  }

  async get(): Promise<Response> {
    const movies = await this.#reader.readAll();
    return Response.json(toMovieListJson(movies), { headers: HEADERS });
  }
}
