import { expect, test } from 'vitest';
import { readHttpsHost } from '../../../src/sharing/tailscale/tailscale-status.ts';
import { SetupProblem } from '../../../src/setup-problem.ts';

test('returns the HTTPS host name', () => {
  const status = { BackendState: 'Running', CertDomains: ['mac.example.ts.net'] };
  expect(readHttpsHost(JSON.stringify(status))).toBe('mac.example.ts.net');
});

test.each([
  ['signed out', { BackendState: 'NeedsLogin', CertDomains: null }, /sign in/],
  ['stopped', { BackendState: 'Stopped', CertDomains: null }, /isn't connected/],
  ['without HTTPS', { BackendState: 'Running', CertDomains: null }, /HTTPS certificates are off/],
])('says how to fix Tailscale when it is %s', (_, status, message) => {
  const read = (): string => readHttpsHost(JSON.stringify(status));
  expect(read).toThrow(SetupProblem);
  expect(read).toThrow(message);
});
