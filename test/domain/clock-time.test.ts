import { expect, test } from 'vitest';
import { formatClockTime, parseClockTime } from '../../src/domain/clock-time.ts';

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

test.each([
  ['0:00:00', 0],
  ['0:34:28', 2068],
  ['10:01:01', 36_061],
])('reads %s as %i seconds', (text, expected) => {
  expect(parseClockTime(text)).toBe(expected);
});

test.each(['', '34:28', '0:60:00', '0:00:60', '1:2:3', '-1:00:00', '1:00:00 '])(
  'rejects "%s"',
  (text) => {
    expect(parseClockTime(text)).toBeUndefined();
  },
);
