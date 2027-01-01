# Product

What the backend is for and what comes next. The PM keeps the roadmap current. Vision and principle changes
are the owner's.

## Vision

The [ScaredyCat app](https://github.com/nehoraigold/scaredy-cat) warns people before each jump scare in a
movie. This backend is where its movies and jump scares come from: accurate, our own, and growing without a
person adding every film by hand.

## Principles

- **The app comes first.** A change here serves a need the app has, or will have, and links its issue there.
- **Accurate before big.** A wrong scare time is worse than a missing movie.
- **The data is ours.** Outside sources fill our model, under terms that let us keep and reuse it
  (`docs/DATA-PLAN.md`).
- **Private until it's ready.** The API is read-only and reachable only over Tailscale until it's hosted
  publicly (#14).

## Roadmap

In order. Each item's issue has its criteria and the decisions it waits for.

1. Our own IDs for movies and jump scares (#21)
2. The database as the source of truth, with the master file as an export (#24)
3. A pipeline runner with a job table (#25)
4. Discovery of films we don't have, from Wikidata (#26)
5. Genres, age rating, IMDb ID and cut, from Wikidata (#12)
6. The `/add-movie-data` skill, moved here from the app (#13)

Research, with no production code: detecting scares from audio (#23), and a scare source for new films (#15).

Later (`P3`): public hosting before the App Store release (#14), feedback on scares and movies (#16), content
warnings (#17), and short descriptions (#18).
