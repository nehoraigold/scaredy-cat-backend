# Architecture

This doc holds only current rules and the agreed direction. Decisions are recorded in issues and PRs. A lasting one becomes one line here, in the section about its topic, ending with `(why: #N)`.

## Direction

- **Language and server:** TypeScript with Hono.
- **API:** REST, read-only for now.
- **Database:** a SQLite file.
- **Hosting:** the owner's Mac, reachable only over Tailscale. The long-term host is deliberately undecided, so host-specific code must be easy to replace, for example by Cloudflare Workers with D1.

## Folders and layers

```
scripts/
  import/      # fills the database from the master copy of the movies
    json/      # reads and checks the file
    plan/      # decides what an import changes
    sqlite/    # writes to the database
migrations/    # SQL files that create and change the schema, applied in name order
src/
  domain/      # models, interfaces and business rules. Knows nothing about the database or HTTP.
  data/        # implements the domain interfaces
    sqlite/    # with SQLite, including migrations and backups
  http/        # endpoints, the JSON and error formats, and the server interfaces
    hono/      # implements the server interfaces with Hono
  sharing/     # interfaces for making the server reachable from the owner's other devices
    tailscale/ # implements them with Tailscale
  main.ts      # opens the database and starts the server with it
```

- `src/domain` imports nothing from other layers, and `src/http` never imports `src/data` or `src/sharing`. ESLint checks both (why: #1).
- `src` is the server, plus code that the scripts share with it. `scripts` may import from `src`, but never the other way around. ESLint checks it (why: #3).
- A new folder that is a layer or wraps a dependency gets its own `no-restricted-imports` block in `eslint.config.js`, in the same PR. Only the last matching block applies to a file, so a folder's block repeats its parent's patterns (why: #27).
- Every dependency sits behind our own interface. Its implementation has its own folder, such as `src/data/sqlite`, `scripts/import/sqlite`, `src/http/hono` or `src/sharing/tailscale`. ESLint checks that nothing else imports SQLite or Hono. The rest of `src/http` uses the web-standard `Request` and `Response` (why: #2).
- A new outside dependency is restricted to its own folder in `eslint.config.js`, as Hono and SQLite are (why: #27).

## API

- The format is documented in [`API.md`](API.md). Within `v1`, only optional fields may be added. Anything else needs a new version (why: #1).
- A movie's ID is its TMDB ID, written as `tmdb-348`. Movies without one aren't stored (why: #1).
- Clients check for changes with an `ETag`. Responses have no fixed cache time (why: #2).
- Errors are logged in full but never sent to the client. Request logs have no IP addresses, headers or queries (why: #2).

## Database

- All access goes through our own interfaces, in `src/domain` or beside the script that needs them, with async methods, because databases such as D1 are async (why: #1).
- The code uses `node:sqlite` and handwritten SQL, with no database dependency (why: #1).
- Every movie and jump scare has a `source_id`. A jump scare's source covers its time and type. Descriptions are always our own (why: #1).
- Never edit a migration that has been merged. Add a new one, because databases that already ran it won't run it again (why: #1).
- The server applies new migrations when it starts, then opens the database read-only (why: #2).
- The live database is outside the repo and never in a synced folder, because syncing it while it's in use can damage it. Backups go to iCloud Drive before migrations run (why: #4).

## Import

- One private `movies.json` is the master copy of the movies, with corrections and our own descriptions already in it. It's kept outside the repo and imported as it is. Fix mistakes there, never only in the database (why: #3).
- A scare more than 10 minutes after the movie's end stops the import. A smaller overrun is only a warning (why: #3).
- An import never deletes a movie. A movie in the file gets exactly the file's scares (why: #3).

## Sharing

- The server accepts connections only from its own computer. `npm run share` adds Tailscale Serve, which is private. Never use Tailscale Funnel, which is public (why: #4).
- Sharing lasts only as long as the command. It never runs in the background (why: #4).

## Code rules

- **Single responsibility.** A module has one reason to change.
- **Open/closed.** Add behavior with a new implementation, not by extending a `switch`.
- **Interface-first.** Write the interface, then its tests, then the implementation. The interface belongs to the code that uses it. Keep it small.
- **Dependency inversion.** Collaborators arrive through constructors or parameters. Concrete ones are created only at the entry point. No global singletons.
- **DRY.** Every piece of knowledge has one home. Two copies means extracting a shared one.
- **Small.** Functions of 20 lines or fewer, files of 150 or fewer, three parameters or fewer.
- **Clear names, minimal comments.** A comment explains _why_. No commented-out code, and no `TODO` without an issue number.
- **Immutable by default.** `readonly` fields and `const`.
- **Explicit errors.** No swallowed errors. Input from outside is validated at the boundary.
- **Testable by construction.** If something is hard to test, fix the design, not the test.

ESLint enforces the size limits and the layers, and bans `console`. The rest is checked in review.

## Toolchain

- Node is pinned in `.nvmrc`, which nvm and CI both read. `engines` in `package.json` must match, and a test checks it.
- Node runs the TypeScript files directly, so there's no build step. `erasableSyntaxOnly` rejects the syntax that Node can't run.
- TypeScript stays on 6.0 until `typescript-eslint` supports 7.
- npm never runs packages' install scripts (`.npmrc`), so a compromised package can't run code when it's installed. A package that needs one won't work.
- Dependency versions are exact.

## Agent team

- The agent team's workflows come from `nehoraigold/agent-team`, pinned by full commit SHA in every `agent-*.yml`, and all pins move together. This repo's side of its contract lives only in `.github/agent-team/` (why: #27).
- Agents may run only the commands in `.github/agent-team/config.yml`, never `npm start`, `share` or `import` (why: #27).
