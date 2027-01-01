# Testing

## The checks

`npm run check` runs Prettier, ESLint, TypeScript and Vitest, in that order. CI (`.github/workflows/ci.yml`)
runs the same steps on every PR and on `main`, and a PR merges only when they pass. There's no coverage gate
yet.

Every push to `main` gets its own CI run, and no later push cancels it: the run on `main` is the only one that
tests the merged code. A new push to a PR does cancel that PR's older run. `test/tooling/ci-concurrency.test.ts`
holds this rule.

## How tests are written

- Tests live in `test/`, in the same folders as the code they test under `src/` or `scripts/`, named
  `<module>.test.ts`.
- Test through the module's interface, not its private parts.
- Each test makes its own temporary database or folder (`test/support/database.ts`,
  `test/support/temporary-folder.ts`) and never touches the live database or the owner's backups.
- No network, no real Tailscale, no real clock where timing matters: collaborators arrive through constructors,
  so tests pass fakes (`test/support/recording-logger.ts`).
- Movie data in tests is made up (`test/support/movies.ts`), never copied from the master
  file or wheresthejump.com.
- A bug fix comes with a test that fails without it.
- An acceptance case from a test plan is a test named with its id, such as `AC-1: …`.
