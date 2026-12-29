import { formatClockTime } from '../../../src/domain/clock-time.ts';
import type { Movie } from '../../../src/domain/movie.ts';
import { findRepeated } from './find-repeated.ts';

// Runtimes are rounded and cuts differ, so a small overrun isn't always a mistake.
const ALLOWED_OVERRUN_SECONDS = 600;

export interface MovieCheck {
  readonly problems: readonly string[];
  readonly warnings: readonly string[];
}

export function checkMovies(movies: readonly Movie[]): MovieCheck {
  return {
    problems: [
      ...findRepeated(movies.map(({ id }) => id)).map(
        (id) => `${id}: more than one movie has this ID`,
      ),
      ...movies.flatMap(findRepeatedTimes),
      ...movies.flatMap((movie) => findOverruns(movie, ALLOWED_OVERRUN_SECONDS, Infinity)),
    ],
    warnings: movies.flatMap((movie) => findOverruns(movie, 0, ALLOWED_OVERRUN_SECONDS)),
  };
}

function findRepeatedTimes({ id, title, jumpScares }: Movie): readonly string[] {
  return findRepeated(jumpScares.map(({ timeSeconds }) => timeSeconds)).map(
    (time) => `${title} (${id}): two jump scares at ${formatClockTime(time)}`,
  );
}

/** Finds the jump scares that are over `min` and up to `max` seconds after the movie ends. */
function findOverruns(movie: Movie, min: number, max: number): readonly string[] {
  const { id, title, runtimeSeconds, jumpScares } = movie;
  if (runtimeSeconds === null) return [];
  return jumpScares
    .map(({ timeSeconds }) => ({ timeSeconds, overrun: timeSeconds - runtimeSeconds }))
    .filter(({ overrun }) => overrun > min && overrun <= max)
    .map(({ timeSeconds }) => formatClockTime(timeSeconds))
    .map((time) => `the jump scare at ${time} is after the end, ${formatClockTime(runtimeSeconds)}`)
    .map((problem) => `${title} (${id}): ${problem}`);
}
