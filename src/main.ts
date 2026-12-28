import { readConfig } from './config.ts';
import { LineLogger } from './http/line-logger.ts';
import { startServer } from './start-server.ts';

const logger = new LineLogger({
  writeInfo: (line) => process.stdout.write(line),
  writeError: (line) => process.stderr.write(line),
  now: () => new Date(),
});
const config = readConfig(process.env);
const server = await startServer(config, logger);
logger.info(`Serving ${config.databasePath} at http://127.0.0.1:${String(server.port)}/v1/movies`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void server.close());
}
