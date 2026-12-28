import { expect, test } from 'vitest';
import { LineLogger } from '../../src/http/line-logger.ts';

function createLogger(): { logger: LineLogger; info: string[]; errors: string[] } {
  const info: string[] = [];
  const errors: string[] = [];
  const logger = new LineLogger({
    writeInfo: (line) => info.push(line),
    writeError: (line) => errors.push(line),
    now: () => new Date(2026, 11, 31, 23, 5, 9),
  });
  return { logger, info, errors };
}

test('starts each line with the local date and time', () => {
  const { logger, info } = createLogger();
  logger.info('GET /v1/movies 200 3ms');
  expect(info).toEqual(['2026-12-31 23:05:09 GET /v1/movies 200 3ms\n']);
});

test('writes errors in full, with their stack and cause', () => {
  const { logger, info, errors } = createLogger();
  logger.error(new Error('Broken', { cause: new Error('Disk full') }));
  expect(info).toEqual([]);
  expect(errors.join('')).toMatch(/^2026-12-31 23:05:09 Error: Broken\n\s+at [^]*Disk full/);
});
