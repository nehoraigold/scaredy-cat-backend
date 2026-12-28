import { fileURLToPath } from 'node:url';

export interface Config {
  readonly port: number;
  readonly databasePath: string;
}

const DEFAULT_PORT = '8787';
const MAX_PORT = 65_535;
const DEFAULT_DATABASE_PATH = fileURLToPath(new URL('../data/scaredy-cat.sqlite', import.meta.url));

export function readConfig(env: Readonly<Record<string, string | undefined>>): Config {
  return {
    port: parsePort(env['PORT'] ?? DEFAULT_PORT),
    databasePath: env['DATABASE_PATH'] ?? DEFAULT_DATABASE_PATH,
  };
}

function parsePort(text: string): number {
  const port = Number(text);
  if (!/^\d+$/.test(text) || port > MAX_PORT) {
    throw new Error(`PORT must be a number from 0 to ${String(MAX_PORT)}, but it is "${text}".`);
  }
  return port;
}
