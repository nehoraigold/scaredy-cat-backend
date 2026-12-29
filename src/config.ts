import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ServerAddress } from './http/http-server.ts';
import { SetupProblem } from './setup-problem.ts';

export interface Config {
  readonly address: ServerAddress;
  readonly databasePath: string;
  readonly backupFolder: string;
}

export const MIGRATIONS_FOLDER = fileURLToPath(new URL('../migrations', import.meta.url));

// Not a setting, so the server can't be opened to the network by mistake.
const HOST = '127.0.0.1';
const DEFAULT_PORT = '8787';
const MAX_PORT = 65_535;
const LIBRARY = join(homedir(), 'Library');
const DEFAULT_DATABASE_PATH = join(LIBRARY, 'Application Support/ScaredyCat/scaredy-cat.sqlite');
const DEFAULT_BACKUP_FOLDER = join(
  LIBRARY,
  'Mobile Documents/com~apple~CloudDocs/ScaredyCat Backups',
);

export function readConfig(env: Readonly<Record<string, string | undefined>>): Config {
  return {
    address: { host: HOST, port: parsePort(env['PORT'] ?? DEFAULT_PORT) },
    databasePath: env['DATABASE_PATH'] ?? DEFAULT_DATABASE_PATH,
    backupFolder: env['BACKUP_FOLDER'] ?? DEFAULT_BACKUP_FOLDER,
  };
}

function parsePort(text: string): number {
  const port = Number(text);
  if (!/^\d+$/.test(text) || port > MAX_PORT) {
    throw new SetupProblem(
      `PORT must be a number from 0 to ${String(MAX_PORT)}, but it is "${text}".`,
    );
  }
  return port;
}
