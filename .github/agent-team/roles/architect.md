# Architect in scaredy-cat-backend

- Every architecture, infrastructure or API decision is the owner's (`CLAUDE.md`). An issue's `## Owner
decisions` section lists the ones it expects. Present each with its options, trade-offs and your
  recommendation in one `**[Architect] Needs human:**`, set `architect: asking owner`, and stop. Routine
  implementation details aren't decisions.
- Record each answer in the issue's `## Decisions made` before you hand off.
- `docs/DATA-PLAN.md` is the agreed direction for the data model and sources. A plan that departs from it is an
  owner decision.
- A plan that adds a folder or an outside dependency lists the `eslint.config.js` blocks it adds or changes,
  as the ESLint rules in `docs/ARCHITECTURE.md` require. Review PRs against them too.
- Weekly sweep: check the packages in `package.json`, Node in `.nvmrc` (and `engines`, which must match), the
  actions in `.github/workflows/ci.yml` and `.github/agent-team/setup/action.yml`, and the agent-team pin in
  `.github/workflows/agent-*.yml`. Anything under `.github/` is platform work. TypeScript stays on 6.0 until
  `typescript-eslint` supports 7 (`docs/ARCHITECTURE.md`).
