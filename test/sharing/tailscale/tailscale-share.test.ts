import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { TailscaleShare } from '../../../src/sharing/tailscale/tailscale-share.ts';
import { createTemporaryFolder } from '../../support/temporary-folder.ts';

const RUNNING = JSON.stringify({ BackendState: 'Running', CertDomains: ['mac.example.ts.net'] });

/** A stand-in for the Tailscale command that records how `serve` was called. */
function createFakeTailscale(serve: string): { command: string; calls: () => string } {
  const folder = createTemporaryFolder();
  const command = join(folder, 'tailscale');
  const log = join(folder, 'calls');
  const script = `#!/bin/sh
if [ "$1" = status ]; then echo '${RUNNING}'; exit; fi
echo "$@" >> '${log}'
${serve}
`;
  writeFileSync(command, script, { mode: 0o755 });
  return { command, calls: () => readFileSync(log, 'utf8') };
}

test('shares the local port privately until it is stopped', async () => {
  const { command, calls } = createFakeTailscale('exec sleep 60');
  const share = await new TailscaleShare(command).start(8787);
  expect(share.url).toBe('https://mac.example.ts.net');
  await vi.waitFor(() => {
    expect(calls()).toBe('serve http://127.0.0.1:8787\n');
  });
  await share.stop();
  await share.ended;
});

test('notices when Tailscale stops sharing', async () => {
  const { command } = createFakeTailscale('exit 1');
  const share = await new TailscaleShare(command).start(8787);
  await expect(share.ended).resolves.toBeUndefined();
});

test('says how to fix it when Tailscale is missing', async () => {
  await expect(new TailscaleShare('/missing/tailscale').start(8787)).rejects.toThrow(
    /Install it from/,
  );
});
