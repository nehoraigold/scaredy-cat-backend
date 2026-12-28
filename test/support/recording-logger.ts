import type { Logger } from '../../src/http/logger.ts';

export class RecordingLogger implements Logger {
  readonly messages: string[] = [];
  readonly errors: unknown[] = [];

  info(message: string): void {
    this.messages.push(message);
  }

  error(error: unknown): void {
    this.errors.push(error);
  }
}
