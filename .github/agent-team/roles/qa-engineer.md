# QA engineer in scaredy-cat-backend

- The checks are `npm run check`: Prettier, ESLint, TypeScript and Vitest, the same as `ci.yml`. There's no
  coverage gate yet, so the nightly run reports checks only.
- Test cases use temporary SQLite files and in-memory fakes from `test/support/`, never the live database, the
  network or Tailscale.
- Test data is made up. Never use real movies' scare times from the master file or wheresthejump.com.
