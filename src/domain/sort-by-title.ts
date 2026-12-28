import type { Movie } from './movie.ts';

const APOSTROPHE = /['’]/g;
const NON_WORD = /[^\p{L}\p{N}]+/gu;
const LEADING_ARTICLE = /^(the|a|an) /;

/** Ignores case, punctuation and a leading article, like the app's bundled list. */
export function sortByTitle(movies: readonly Movie[]): readonly Movie[] {
  return movies
    .map((movie) => ({ movie, key: sortKey(movie) }))
    .sort((a, b) => compare(a.key, b.key))
    .map(({ movie }) => movie);
}

function sortKey({ title, year }: Movie): string {
  const words = title.toLowerCase().replace(APOSTROPHE, '').replace(NON_WORD, ' ').trim();
  return `${words.replace(LEADING_ARTICLE, '')} ${String(year ?? '')}`;
}

function compare(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
