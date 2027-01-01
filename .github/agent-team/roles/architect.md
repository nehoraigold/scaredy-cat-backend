# Architect in scaredy-cat-backend

- Every architecture, infrastructure or API decision is the owner's (`CLAUDE.md`). An issue's `## Owner
decisions` section lists the ones it expects. Present each with its options, trade-offs and your
  recommendation in one `**[Architect] Needs human:**`, set `architect: asking owner`, and stop. Routine
  implementation details aren't decisions.
- Record each answer in the issue's `## Decisions made` before you hand off.
- `docs/DATA-PLAN.md` is the agreed direction for the data model and sources. A plan that departs from it is an
  owner decision.
- Plans name the ESLint layer rules they rely on. A new folder under `src/` needs its import rules in
  `eslint.config.js` in the same PR.
- Weekly sweep: the dependencies are in `package.json`. TypeScript stays on 6.0 until `typescript-eslint`
  supports 7 (`docs/ARCHITECTURE.md`).
