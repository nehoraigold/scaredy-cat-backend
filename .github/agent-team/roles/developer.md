# Developer in scaredy-cat-backend

- Run `npm run check` before every push, and `npm run format` to fix formatting.
- Build pipeline stages, imports and their tests, but never run `npm start`, `npm run share`,
  `npm run import` or a pipeline. CI has no database or movie data for them.
- Never put movie data in a comment, PR, commit message or log, and never store wheresthejump descriptions.
- A schema change is a new file in `migrations/`. Never edit a merged one.
