import type { JumpScare } from '../../../src/domain/jump-scare.ts';
import type { Movie } from '../../../src/domain/movie.ts';

export function isSameMovie(a: Movie, b: Movie): boolean {
  return (
    a.id === b.id &&
    a.title === b.title &&
    a.director === b.director &&
    a.year === b.year &&
    a.runtimeSeconds === b.runtimeSeconds &&
    a.jumpScares.length === b.jumpScares.length &&
    a.jumpScares.every((scare, index) => isSameScare(scare, b.jumpScares[index]))
  );
}

function isSameScare(a: JumpScare, b: JumpScare | undefined): boolean {
  return a.timeSeconds === b?.timeSeconds && a.type === b.type && a.description === b.description;
}
