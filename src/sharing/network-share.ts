export interface NetworkShare {
  start(localPort: number): Promise<ActiveShare>;
}

export interface ActiveShare {
  readonly url: string;
  /** Resolves when sharing ends, whether or not it was asked to. */
  readonly ended: Promise<void>;
  stop(): Promise<void>;
}
