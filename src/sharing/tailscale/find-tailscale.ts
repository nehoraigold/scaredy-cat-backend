import { existsSync } from 'node:fs';

const MAC_APP_COMMAND = '/Applications/Tailscale.app/Contents/MacOS/Tailscale';

export function findTailscale(): string {
  return existsSync(MAC_APP_COMMAND) ? MAC_APP_COMMAND : 'tailscale';
}
