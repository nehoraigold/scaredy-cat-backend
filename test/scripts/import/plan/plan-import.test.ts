import { expect, test } from 'vitest';
import { planImport } from '../../../../scripts/import/plan/plan-import.ts';
import type { JumpScare } from '../../../../src/domain/jump-scare.ts';
import type { Movie } from '../../../../src/domain/movie.ts';
import { movieWith } from '../../../support/movies.ts';

const scareAt = (timeSeconds: number): JumpScare => ({
  timeSeconds,
  type: 'minor',
  description: null,
});
const movieWithScares = (...times: readonly number[]): Movie =>
  movieWith({ runtimeSeconds: 6000, jumpScares: times.map(scareAt) });

test('sorts movies into added, updated, unchanged and kept', () => {
  const added = movieWith({ id: 'tmdb-2' });
  const before = movieWith({ id: 'tmdb-3', jumpScares: [scareAt(1)] });
  const updated = { ...before, jumpScares: [{ ...scareAt(1), description: 'A cat' }] };
  const unchanged = movieWith({ id: 'tmdb-4', jumpScares: [scareAt(1)] });
  const kept = movieWith({ id: 'tmdb-5' });
  expect(planImport([added, updated, unchanged], [before, unchanged, kept])).toEqual({
    problems: [],
    warnings: [],
    added: [added],
    updated: [updated],
    unchanged: [unchanged],
    kept: [kept],
  });
});

test.each([
  ['a repeated movie', [movieWithScares(), movieWithScares()], /tmdb-1: more than one/],
  ['two scares at one time', [movieWithScares(5, 5)], /two jump scares at 0:00:05/],
  ['a scare long after the end', [movieWithScares(6601)], /1:50:01 is after the end/],
])('finds %s', (_, movies, expected) => {
  expect(planImport(movies, []).problems).toEqual([expect.stringMatching(expected)]);
});

test('only warns about a scare up to 10 minutes after the end', () => {
  const plan = planImport([movieWithScares(6000, 6600)], []);
  expect(plan.problems).toEqual([]);
  expect(plan.warnings).toEqual([expect.stringContaining('1:50:00')]);
});
