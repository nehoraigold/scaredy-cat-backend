import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import packageJson from '../../package.json' with { type: 'json' };

const pinnedVersion = readFileSync(new URL('../../.nvmrc', import.meta.url), 'utf8').trim();

test('package.json requires the Node version pinned in .nvmrc', () => {
  expect(packageJson.engines.node).toBe(pinnedVersion);
});

test('the tests run on the pinned Node version', () => {
  expect(process.versions.node).toBe(pinnedVersion);
});
