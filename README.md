# ScaredyCat backend

Serves movies and their jump scares to the [ScaredyCat app](https://github.com/nehoraigold/scaredy-cat), which warns people before each jump scare.

**Status:** the API format and database schema are defined, but there is no server yet. The first version will run on the owner's Mac and be reachable over Tailscale. See the [open issues](https://github.com/nehoraigold/scaredy-cat-backend/issues).

## Setup

You need [nvm](https://github.com/nvm-sh/nvm). From the repo root:

```bash
nvm install    # the Node version in .nvmrc
npm ci
npm run check  # formatting, lint, types and tests: the same checks as CI
```

## Docs

- [`CLAUDE.md`](CLAUDE.md): how to work in this repo
- [`docs/API.md`](docs/API.md): the API format
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): code rules and agreed direction
