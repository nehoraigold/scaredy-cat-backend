import { expect, test } from 'vitest';
import { sortByTitle } from '../../src/domain/sort-by-title.ts';
import { movieWith } from '../support/movies.ts';

function sortedTitles(titles: readonly string[]): readonly string[] {
  return sortByTitle(titles.map((title) => movieWith({ title }))).map(({ title }) => title);
}

test('ignores case, punctuation and a leading article', () => {
  const sorted = ['alien', 'The Babadook', 'Nope', 'A Quiet Place', '[Rec]', 'The Ring', 'V/H/S'];
  expect(sortedTitles(sorted.toReversed())).toEqual(sorted);
});

test('ignores apostrophes instead of splitting the word', () => {
  expect(sortedTitles(['Rosen', 'Rose’s Baby', 'Rose Red'])).toEqual([
    'Rose Red',
    'Rosen',
    'Rose’s Baby',
  ]);
});

test('puts movies with the same title in year order', () => {
  const movies = [2018, 1978].map((year) => movieWith({ title: 'Halloween', year }));
  expect(sortByTitle(movies).map(({ year }) => year)).toEqual([1978, 2018]);
});

test('leaves the original list unchanged', () => {
  const movies = ['Us', 'Alien'].map((title) => movieWith({ title }));
  sortByTitle(movies);
  expect(movies.map(({ title }) => title)).toEqual(['Us', 'Alien']);
});
