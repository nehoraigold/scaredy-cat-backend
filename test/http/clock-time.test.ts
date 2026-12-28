import { expect, test } from 'vitest';
import { formatClockTime } from '../../src/http/clock-time.ts';

test.each([
  [0, '0:00:00'],
  [59, '0:00:59'],
  [60, '0:01:00'],
  [2068, '0:34:28'],
  [3600, '1:00:00'],
  [36_061, '10:01:01'],
])('formats %i seconds as %s', (seconds, expected) => {
  expect(formatClockTime(seconds)).toBe(expected);
});
