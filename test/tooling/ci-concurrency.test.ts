import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const ci = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8');

test('a push to a PR cancels its older CI run, but every run on main finishes', () => {
  expect(ci).toMatch(
    /^concurrency:\n {2}group: ci-\$\{\{ github\.event_name == 'pull_request' && github\.ref \|\| github\.sha \}\}\n {2}cancel-in-progress: true$/m,
  );
});
