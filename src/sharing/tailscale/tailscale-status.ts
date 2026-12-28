import { SetupProblem } from '../../setup-problem.ts';

const SIGNED_OUT = 'Tailscale is signed out. Open the Tailscale app, sign in, and try again.';
const NOT_CONNECTED = "Tailscale isn't connected. Open the Tailscale app, connect, and try again.";
const HTTPS_IS_OFF = `Tailscale's HTTPS certificates are off, and the app needs HTTPS.
Open https://login.tailscale.com/admin/dns, turn on MagicDNS and HTTPS Certificates, and try again.
This puts the Mac's Tailscale name in a permanent public log, so first check that it's not private.`;

interface TailscaleStatus {
  readonly BackendState?: string;
  readonly CertDomains?: readonly string[] | null;
}

/** Returns this computer's HTTPS host name from the output of `tailscale status --json`. */
export function readHttpsHost(statusJson: string): string {
  const status = JSON.parse(statusJson) as TailscaleStatus;
  if (status.BackendState === 'NeedsLogin') throw new SetupProblem(SIGNED_OUT);
  if (status.BackendState !== 'Running') throw new SetupProblem(NOT_CONNECTED);
  const host = status.CertDomains?.[0];
  if (host === undefined) throw new SetupProblem(HTTPS_IS_OFF);
  return host;
}
