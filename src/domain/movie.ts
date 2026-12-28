import type { JumpScare } from './jump-scare.ts';

export interface Movie {
  readonly id: string;
  readonly title: string;
  readonly director: string | null;
  readonly year: number | null;
  readonly runtimeSeconds: number | null;
  /** In the order they happen. */
  readonly jumpScares: readonly JumpScare[];
}
