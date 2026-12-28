import { once } from 'node:events';
import { connect } from 'node:net';
import { text } from 'node:stream/consumers';
import { expect, onTestFinished, test } from 'vitest';
import { NodeHttpServer } from '../../../src/http/hono/node-http-server.ts';
import type { RequestHandler, RunningServer } from '../../../src/http/http-server.ts';
import { RecordingLogger } from '../../support/recording-logger.ts';

const HOST = '127.0.0.1';

async function start(
  handle: RequestHandler,
  logger = new RecordingLogger(),
): Promise<RunningServer> {
  const server = await new NodeHttpServer(handle, logger).listen({ host: HOST, port: 0 });
  onTestFinished(() => server.close());
  return server;
}

const ok: RequestHandler = () => Promise.resolve(new Response('ok'));

test('rejects when the port is already in use', async () => {
  const { port } = await start(ok);
  await expect(
    new NodeHttpServer(ok, new RecordingLogger()).listen({ host: HOST, port }),
  ).rejects.toThrow(/EADDRINUSE/);
});

test('answers a malformed request in the error format', async () => {
  const { port } = await start(ok);
  const socket = connect(port, HOST);
  await once(socket, 'connect');
  socket.write('GET / HTTP/1.1\r\nHost: not a host\r\nConnection: close\r\n\r\n');
  const response = await text(socket);
  expect(response).toMatch(/^HTTP\/1\.1 400 /);
  expect(response).toContain('"code":"bad_request"');
});

test('hides and logs an error that the handler did not catch', async () => {
  const logger = new RecordingLogger();
  const error = new Error('secret');
  const { port } = await start(() => Promise.reject(error), logger);
  const response = await fetch(`http://${HOST}:${String(port)}/`);
  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain('secret');
  expect(logger.errors).toEqual([error]);
});
