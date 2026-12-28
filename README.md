# ScaredyCat backend

Serves movies and their jump scares to the [ScaredyCat app](https://github.com/nehoraigold/scaredy-cat), which warns people before each jump scare.

**Status:** the server works on your own computer, but there's no command to import movies yet, and it isn't shared over Tailscale yet. See the [open issues](https://github.com/nehoraigold/scaredy-cat-backend/issues).

## Setup

You need [nvm](https://github.com/nvm-sh/nvm). From the repo root:

```bash
nvm install    # the Node version in .nvmrc
npm ci
npm run check  # formatting, lint, types and tests: the same checks as CI
```

## Run the server

```bash
npm start
```

Then open <http://127.0.0.1:8787/v1/movies>. The database is created the first time, with no movies in it. Press Ctrl+C to stop.

| Setting         | Default                   |
| --------------- | ------------------------- |
| `PORT`          | `8787`                    |
| `DATABASE_PATH` | `data/scaredy-cat.sqlite` |

## Docs

- [`CLAUDE.md`](CLAUDE.md): how to work in this repo
- [`docs/API.md`](docs/API.md): the API format
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): code rules and agreed direction
