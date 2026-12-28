import { expect, test } from 'vitest';
import type { Endpoint } from '../../../src/http/endpoint.ts';
import { createHonoRequestHandler } from '../../../src/http/hono/hono-request-handler.ts';
import { RecordingLogger } from '../../support/recording-logger.ts';

function endpoint(get: Endpoint['get']): Endpoint {
  return { path: '/things', get };
}

const working = endpoint(() => Promise.resolve(Response.json({ things: [] })));

async function send(target: Endpoint, path: string, init?: RequestInit): Promise<Response> {
  const handle = createHonoRequestHandler([target], new RecordingLogger());
  return handle(new Request(`http://localhost${path}`, init));
}

test('answers an unknown address with a 404', async () => {
  const response = await send(working, '/nothing');
  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({
    error: { code: 'not_found', message: 'There is nothing at this address.' },
  });
});

test.each(['POST', 'PUT', 'PATCH', 'DELETE'])('refuses %s', async (method) => {
  const response = await send(working, '/things', { method });
  expect(response.status).toBe(405);
  expect(response.headers.get('Allow')).toBe('GET, HEAD');
  expect(await response.json()).toEqual({
    error: { code: 'method_not_allowed', message: 'This API is read-only.' },
  });
});

test('logs an unexpected error but tells the client nothing about it', async () => {
  const logger = new RecordingLogger();
  const error = new Error('secret table is missing');
  const handle = createHonoRequestHandler([endpoint(() => Promise.reject(error))], logger);
  const response = await handle(new Request('http://localhost/things'));

  expect(response.status).toBe(500);
  expect(await response.json()).toEqual({
    error: { code: 'internal_error', message: 'Something went wrong.' },
  });
  expect(logger.errors).toEqual([error]);
  expect(logger.messages).toEqual([expect.stringMatching(/^GET \/things 500 \d+ms$/)]);
});

test('logs one line per request, without the query', async () => {
  const logger = new RecordingLogger();
  const handle = createHonoRequestHandler([working], logger);
  await handle(new Request('http://localhost/things?name=someone'));
  expect(logger.messages).toEqual([expect.stringMatching(/^GET \/things 200 \d+ms$/)]);
});
