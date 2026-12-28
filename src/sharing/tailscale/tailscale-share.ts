import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { promisify } from 'node:util';
import { SetupProblem } from '../../setup-problem.ts';
import type { ActiveShare, NetworkShare } from '../network-share.ts';
import { readHttpsHost } from './tailscale-status.ts';

const run = promisify(execFile);

const NOT_AVAILABLE =
  "Tailscale didn't answer. Install it from https://tailscale.com/download, open it, and try again.";

/** Shares with the owner's Tailscale network only. `tailscale funnel` would be public. */
export class TailscaleShare implements NetworkShare {
  readonly #command: string;

  constructor(command: string) {
    this.#command = command;
  }

  async start(localPort: number): Promise<ActiveShare> {
    const host = readHttpsHost(await this.#readStatus());
    // Without `--bg`, sharing lasts only as long as this process.
    const args = ['serve', `http://127.0.0.1:${String(localPort)}`];
    const process = spawn(this.#command, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    const ended = once(process, 'exit').then(() => undefined);
    return {
      url: `https://${host}`,
      ended,
      stop: async () => {
        process.kill();
        await ended;
      },
    };
  }

  async #readStatus(): Promise<string> {
    try {
      return (await run(this.#command, ['status', '--json'])).stdout;
    } catch (cause) {
      throw new SetupProblem(NOT_AVAILABLE, { cause });
    }
  }
}
