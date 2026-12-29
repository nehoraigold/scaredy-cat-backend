import { parseClockTime } from '../../../src/domain/clock-time.ts';
import type { JumpScare, JumpScareType } from '../../../src/domain/jump-scare.ts';
import type { Movie } from '../../../src/domain/movie.ts';
import type { JsonFields } from './json-fields.ts';

const MOVIE_ID = /^tmdb-[1-9]\d*$/;
const YEAR = /^\d{4}$/;

export function readMovie(fields: JsonFields): Movie {
  fields.allowOnly(['id', 'title', 'director', 'year', 'runtime', 'jumpScares']);
  return {
    id: readId(fields),
    title: fields.text('title'),
    director: fields.optionalText('director'),
    year: fields.parsed('year', parseYear, 'a year with four digits'),
    runtimeSeconds: fields.parsed('runtime', parseRuntime, 'h:mm:ss and more than 0:00:00'),
    jumpScares: fields.list('jumpScares').map(readJumpScare),
  };
}

function readJumpScare(fields: JsonFields): JumpScare {
  fields.allowOnly(['time', 'type', 'description']);
  if (!fields.has('time')) fields.report('time is missing');
  return {
    timeSeconds: fields.parsed('time', parseClockTime, 'h:mm:ss') ?? 0,
    type: fields.parsed('type', parseScareType, '"major" or "minor"'),
    description: fields.optionalText('description'),
  };
}

function readId(fields: JsonFields): string {
  const id = fields.text('id');
  if (id !== '' && !MOVIE_ID.test(id)) {
    fields.report(`id must look like tmdb-348, but it is "${id}"`);
  }
  return id;
}

function parseYear(text: string): number | undefined {
  return YEAR.test(text) ? Number(text) : undefined;
}

function parseRuntime(text: string): number | undefined {
  const seconds = parseClockTime(text);
  return seconds === 0 ? undefined : seconds;
}

function parseScareType(text: string): JumpScareType | undefined {
  return text === 'major' || text === 'minor' ? text : undefined;
}
