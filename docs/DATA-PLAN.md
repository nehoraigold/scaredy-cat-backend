# Data plan

Where our data model and sources are going, agreed in #19 and #20. The work is in issues. Once built, lasting rules move to `ARCHITECTURE.md`.

## Goals

- The data is our own: our own IDs, kept for as long as we like, and accurate.
- Outside sources fill our model. They don't shape it.
- Prefer sources whose terms let us keep and reuse the data without limits.

## Sources

| Source            | Terms                                                                                                                                                  | Gives us                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Wikidata          | Structured data is CC0: no attribution, no commercial limit, no retention limit                                                                        | IMDb ID, TMDB ID, genres, subgenres, US certification, runtime, director, year |
| wheresthejump.com | Facts only. Its descriptions are copyrighted and never stored. May the data ship publicly? Not answered yet (nehoraigold/scaredy-cat#368)              | Jump scare times and types, runtime of the cut they were timed on              |
| Owner             | Ours                                                                                                                                                   | Cut, corrections                                                               |
| TMDB              | Non-commercial only, data kept at most 6 months, TMDB logo and notice in the app, no use with AI (API terms 1.A, 1.C, 2.A, 3, last updated 2023-10-20) | Nothing for now: posters were left out (#20)                                   |

### Wikidata

- Use the Action API (`wbgetentities`, up to 50 items per request) by each movie's Wikidata ID. The query service is moving to a new backend, and the old one degrades from February 2027.
- Every request sends a descriptive User-Agent with a way to contact us, such as the repo's URL. Generic agents are refused.
- Wikidata's genres are fine-grained (Alien has 13), so they're mapped to our own genre list.
- Its poster property only points to Wikimedia Commons files. Each file has its own licence, and most modern posters won't be there.
- Movies are matched to Wikidata items by TMDB ID, in one query-service request.

### Wikidata test (#20)

Run on 2026-12-31 on all 1,013 movies:

- 989 (98%) matched exactly one item, none matched more than one, and 24 matched none. Those 24 are small independent films, and stay without Wikidata's fields for now.

| Field (of 989 matched) | Coverage |
| ---------------------- | -------- |
| TMDB ID, IMDb ID       | 100%     |
| Release date           | 98%      |
| Genres                 | 97%      |
| Director               | 96%      |
| Runtime                | 93%      |
| US certification       | 40%      |
| Poster on Commons      | 6 movies |

- Directors disagree on 41 movies. Many are typos in our data, and a few may be wrong matches.
- Years disagree on 29, all but 3 by one year (festival or release year).
- Runtimes differ by more than 2 minutes on 191, and ours is longer on 139. Large gaps usually mean a different cut (Aliens: 154 against 137 minutes).

### Decisions (#20)

- Certification comes from Wikidata only for now, and a missing one means unknown. Other public sources may fill gaps later.
- No posters for now, so we use nothing from TMDB.
- Movies without a Wikidata item stay without its fields for now.

### Open questions

- Other public sources for certification
- Jump scare sources for new films (#15)

## Genres, subgenres and content warnings

Three lists, each with its own purpose. We own all three lists, and Wikidata's genres are mapped to them.

|               | Genres                   | Subgenres                 | Content warnings                                       |
| ------------- | ------------------------ | ------------------------- | ------------------------------------------------------ |
| Answers       | What kind of film is it? | What kind of scary is it? | What will I see that I might want to avoid?            |
| Used for      | Browsing and filtering   | Choosing a scare you like | Avoiding what you can't stomach                        |
| Source        | Wikidata, mapped         | Wikidata, mapped          | Our own judgment for each film. Wikidata only suggests |
| Missing means | Unknown                  | Unknown                   | Unknown, never "none"                                  |

**Genres:** horror, thriller, drama, science fiction, mystery, comedy, action, fantasy, crime, adventure, romance, war.

**Subgenres** (premise, villain or format), with the Wikidata genres each one includes:

| Subgenre      | Includes                                     |
| ------------- | -------------------------------------------- |
| slasher       | giallo                                       |
| psychological | psychological horror and thriller            |
| ghost         |                                              |
| supernatural  | demonic, satanic, religious                  |
| monster       | creature, kaiju, natural horror, cannibal    |
| zombie        |                                              |
| found footage | pseudo-documentary, screenlife, mockumentary |
| alien         | science fiction horror, alien invasion       |
| apocalyptic   | post-apocalyptic                             |
| vampire       |                                              |
| survival      | disaster                                     |
| body horror   |                                              |
| gothic        | gothic horror, Southern Gothic               |
| werewolf      |                                              |
| anthology     |                                              |

**Content warnings** (what's on screen, whatever the genre, #17):

- gore: graphic, on-screen blood or bodily injury. Wikidata's "splatter" and "gore film" only suggest it.
- torture: prolonged suffering, shown on screen
- sexual violence: shown on screen or clearly implied. Wikidata's "rape and revenge" only suggests it.
- animal harm: an animal is hurt or killed
- harm to children: a child is hurt or killed
- suicide or self-harm
- flashing lights: a risk for photosensitive viewers
- Maybe later: phobia triggers, such as spiders, insects or needles

**Dropped:** Wikidata genres that aren't genres to us, such as teen, independent, LGBTQ-related, Christmas, exploitation, experimental, musical, western and documentary.

API fields: `genres`, `subgenres` and `contentWarnings`.

## Data model

Our own IDs are ULIDs, except genres, subgenres and content warnings, which use readable slugs because we own the lists. Values are trimmed. Genre names are lowercase.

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

### `subgenres` and `movie_subgenres`

The same shape as `genres` and `movie_genres`, for example `found-footage`.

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
- Content warnings (#17): `content_warnings` and `movie_content_warnings`, shaped like `genres` and `movie_genres`.
- Feedback (#16): its own database.
- Posters: none for now. If they come from TMDB later, its data needs a fetch time and must be refreshed or removed within 6 months.

## What changes from today

- A movie's ID is no longer its TMDB ID (`tmdb-348`, why: #1). The API promises IDs never change, but the app doesn't use movie IDs yet, so they can change within `v1` (owner, 2026-12-30).
- Jump scares get stable IDs instead of being re-inserted on each import.
- `movies.source_id` goes away. Field sources become rules in `ARCHITECTURE.md`.
- #12 fills its fields from Wikidata instead of TMDB, and adds subgenres. #13's TMDB steps change to match.
- #17's content labels become content warnings.
