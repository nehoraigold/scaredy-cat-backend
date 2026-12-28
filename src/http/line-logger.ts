import { inspect } from 'node:util';
import type { Logger } from './logger.ts';

interface LineLoggerOptions {
  readonly writeInfo: (line: string) => void;
  readonly writeError: (line: string) => void;
  readonly now: () => Date;
}

/** Writes readable lines that start with the local date and time. */
export class LineLogger implements Logger {
  readonly #options: LineLoggerOptions;

  constructor(options: LineLoggerOptions) {
    this.#options = options;
  }

  info(message: string): void {
    this.#options.writeInfo(this.#line(message));
  }

  error(error: unknown): void {
    this.#options.writeError(this.#line(inspect(error)));
  }

  #line(text: string): string {
    // Swedish dates are written as 2026-12-31 23:59:59.
    return `${this.#options.now().toLocaleString('sv-SE')} ${text}\n`;
  }
}
