# Architecture

This doc holds only current rules and the agreed direction. Decisions are recorded in issues and PRs. A lasting one becomes one line here, in the section about its topic, ending with `(why: #N)`.

## Direction

- **Language and server:** TypeScript with Hono.
- **API:** REST, read-only for now.
- **Database:** a SQLite file.
- **Hosting:** the owner's Mac, reachable only over Tailscale. The long-term host is deliberately undecided, so host-specific code must be easy to replace, for example by Cloudflare Workers with D1.

Still open: the API format, film IDs, tables, database library, and folders and layers. They are decided in [#1](https://github.com/nehoraigold/scaredy-cat-backend/issues/1).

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

ESLint enforces the size limits and bans `console`. The rest is checked in review.

## Toolchain

- Node is pinned in `.nvmrc`, which nvm and CI both read. `engines` in `package.json` must match, and a test checks it.
- Node runs the TypeScript files directly, so there's no build step. `erasableSyntaxOnly` rejects the syntax that Node can't run.
- TypeScript stays on 6.0 until `typescript-eslint` supports 7.
- npm never runs packages' install scripts (`.npmrc`), so a compromised package can't run code when it's installed. A package that needs one won't work.
- Dependency versions are exact.
