import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, onTestFinished, test } from 'vitest';
import { openMovieDatabase } from '../src/data/sqlite/open-movie-database.ts';
import { SqliteMovieReader } from '../src/data/sqlite/sqlite-movie-reader.ts';
import { startServer } from '../src/start-server.ts';
import { migrationsFolder } from './support/database.ts';
import { RecordingLogger } from './support/recording-logger.ts';

interface TestServer {
  readonly url: string;
  readonly change: (sql: string) => void;
}

const HOST = '127.0.0.1';

async function start(): Promise<TestServer> {
  const folder = mkdtempSync(join(tmpdir(), 'scaredy-cat-'));
  const databasePath = join(folder, 'new-folder', 'movies.sqlite');
  const database = openMovieDatabase(databasePath, migrationsFolder);
  const reader = new SqliteMovieReader(database);
  const server = await startServer({ host: HOST, port: 0 }, reader, new RecordingLogger());
  const writer = new DatabaseSync(databasePath);
  onTestFinished(async () => {
    writer.close();
    await server.close();
    database.close();
    rmSync(folder, { recursive: true });
  });
  writer.exec("INSERT INTO sources (id, name) VALUES ('test', 'Test')");
  return {
    url: `http://${HOST}:${String(server.port)}/v1/movies`,
    change: (sql) => {
      writer.exec(sql);
    },
  };
}

const ADD_ALIEN = "INSERT INTO movies VALUES ('tmdb-348', 'Alien', NULL, 1979, 7020, 'test')";
const ADD_US = "INSERT INTO movies VALUES ('tmdb-458723', 'Us', NULL, NULL, NULL, 'test')";

test('serves an empty list from a new database', async () => {
  const { url } = await start();
  expect(await (await fetch(url)).json()).toEqual({ movies: [] });
});

test('serves every movie in the documented format', async () => {
  const { url, change } = await start();
  change(`${ADD_US}; ${ADD_ALIEN};
    INSERT INTO jump_scares (movie_id, time_seconds, type, description, source_id)
    VALUES ('tmdb-348', 2068, 'minor', 'It’s awake', 'test')`);
  const response = await fetch(url);

  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toMatch(/^application\/json/);
  expect(await response.json()).toEqual({
    movies: [
      {
        id: 'tmdb-348',
        title: 'Alien',
        year: '1979',
        runtime: '1:57:00',
        jumpScares: [{ time: '0:34:28', type: 'minor', description: 'It’s awake' }],
      },
      { id: 'tmdb-458723', title: 'Us', jumpScares: [] },
    ],
  });
});

test.each(['gzip', 'identity'])('sends the list again only after a change (%s)', async (coding) => {
  const { url, change } = await start();
  change(ADD_ALIEN);
  const first = await fetch(url, { headers: { 'Accept-Encoding': coding } });
  const headers = { 'Accept-Encoding': coding, 'If-None-Match': first.headers.get('ETag') ?? '' };
  expect(first.headers.get('Cache-Control')).toBe('no-cache');

  const unchanged = await fetch(url, { headers });
  expect(unchanged.status).toBe(304);
  expect(await unchanged.text()).toBe('');

  change(ADD_US);
  const changed = await fetch(url, { headers });
  expect(changed.status).toBe(200);
  expect(await changed.json()).toMatchObject({ movies: [{ title: 'Alien' }, { title: 'Us' }] });
});
