export type JumpScareType = 'major' | 'minor';

export interface JumpScare {
  readonly timeSeconds: number;
  readonly type: JumpScareType | null;
  readonly description: string | null;
}
