# Data plan (draft)

A proposal, not yet agreed. It describes where we want our data model and sources to end up. Once decided, lasting rules move to `ARCHITECTURE.md` and the work moves to issues.

## Goals

- The data is our own: our own IDs, kept for as long as we like, and accurate.
- Outside sources fill our model. They don't shape it.
- Prefer sources whose terms let us keep and reuse the data without limits.

## Sources

| Source            | Terms                                                                                                                                                  | Gives us                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Wikidata          | Structured data is CC0: no attribution, no commercial limit, no retention limit                                                                        | IMDb ID, TMDB ID, genres, US certification, runtime, director, year |
| wheresthejump.com | Facts only. Its descriptions are copyrighted and never stored. May the data ship publicly? Not answered yet (nehoraigold/scaredy-cat#368)              | Jump scare times and types, runtime of the cut they were timed on   |
| Owner             | Ours                                                                                                                                                   | Cut, corrections                                                    |
| TMDB              | Non-commercial only, data kept at most 6 months, TMDB logo and notice in the app, no use with AI (API terms 1.A, 1.C, 2.A, 3, last updated 2023-10-20) | Posters, if we decide we need them                                  |

### Wikidata

- Use the Action API (`wbgetentities`, up to 50 items per request) by each movie's Wikidata ID. The query service is moving to a new backend, and the old one degrades from February 2027.
- Every request sends a descriptive User-Agent with a way to contact us, such as the repo's URL. Generic agents are refused.
- Wikidata's genres are fine-grained (Alien has 13), so they're mapped to our own genre list.
- Its poster property only points to Wikimedia Commons files. Each file has its own licence, and most modern posters won't be there.
- Checked on Alien (Q103569): TMDB ID 348, IMDb ID tt0078748, MPA rating, 117 minutes, 13 genres. Coverage across our movies isn't tested yet.

### Open questions

- Posters: TMDB, free Commons posters only, or none
- Whether we use TMDB at all
- Coverage of Wikidata across our movies
- Jump scare sources for new films (#15)

## Data model

Our own IDs are ULIDs, except genres, which use readable slugs because we own the list. Values are trimmed. Genre names are lowercase.

Each field's source is a documented rule, not stored per row. Only jump scares record a source per row, because several scare sources are likely to mix.

### `sources`

| Column | Type               | Example                   |
| ------ | ------------------ | ------------------------- |
| `id`   | `TEXT` primary key | `wheresthejump`           |
| `name` | `TEXT`             | Where's the Jump?         |
| `url`  | `TEXT`, optional   | https://wheresthejump.com |

### `movies`

| Column            | Type                     | Example       |
| ----------------- | ------------------------ | ------------- |
| `id`              | `TEXT` primary key, ours | `01JH8Z3K9V…` |
| `title`           | `TEXT`                   | Alien         |
| `director`        | `TEXT`, optional         | Ridley Scott  |
| `year`            | `INTEGER`, optional      | 1979          |
| `runtime_seconds` | `INTEGER`, optional      | 7020          |
| `cut`             | `TEXT`, optional         | Theatrical    |
| `certification`   | `TEXT`, optional         | R             |

### `jump_scares`

| Column         | Type                                                                     | Example          |
| -------------- | ------------------------------------------------------------------------ | ---------------- |
| `id`           | `TEXT` primary key, ours, kept in the master file so it survives imports | `01JH8Z4QX2…`    |
| `movie_id`     | `TEXT` → `movies`                                                        | `01JH8Z3K9V…`    |
| `time_seconds` | `INTEGER`                                                                | 3605             |
| `type`         | `TEXT`, optional                                                         | major            |
| `description`  | `TEXT`, optional, our own words                                          | The chestburster |
| `source_id`    | `TEXT` → `sources`                                                       | `wheresthejump`  |

### `genres`

| Column | Type               | Example           |
| ------ | ------------------ | ----------------- |
| `id`   | `TEXT` primary key | `science-fiction` |
| `name` | `TEXT` unique      | science fiction   |

### `movie_genres`

Primary key: (`movie_id`, `genre_id`).

| Column     | Type              | Example       |
| ---------- | ----------------- | ------------- |
| `movie_id` | `TEXT` → `movies` | `01JH8Z3K9V…` |
| `genre_id` | `TEXT` → `genres` | `horror`      |

### `external_ids`

Primary key: (`movie_id`, `provider`). Unique: (`provider`, `external_id`).

| Column        | Type              | Example                    |
| ------------- | ----------------- | -------------------------- |
| `movie_id`    | `TEXT` → `movies` | `01JH8Z3K9V…`              |
| `provider`    | `TEXT`            | `wikidata`, `imdb`, `tmdb` |
| `external_id` | `TEXT`            | `Q103569`                  |

### `applied_migrations`

Unchanged.

### Later

- Descriptions (#18): a column on `movies`.
- Content labels (#17): tables like `genres` and `movie_genres`.
- Feedback (#16): its own database.
- Posters: a column or table once the source is chosen. If it's TMDB, its data needs a fetch time and must be refreshed or removed within 6 months.

## What changes from today

- A movie's ID is no longer its TMDB ID (`tmdb-348`, why: #1). The API promises IDs never change, but the app doesn't use movie IDs yet, so they can change within `v1` (owner, 2026-12-30).
- Jump scares get stable IDs instead of being re-inserted on each import.
- `movies.source_id` goes away. Field sources become rules in `ARCHITECTURE.md`.
- #12 fills its fields from Wikidata instead of TMDB. #13's TMDB steps change to match.
