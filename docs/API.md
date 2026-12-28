# API

Read-only JSON over HTTPS. The server doesn't exist yet: it's [#2](https://github.com/nehoraigold/scaredy-cat-backend/issues/2).

## `GET /v1/movies`

Returns every movie, sorted by title. Sorting ignores case, punctuation and a leading "The", "A" or "An".

```json
{
  "movies": [
    {
      "id": "tmdb-348",
      "title": "Alien",
      "director": "Ridley Scott",
      "year": "1979",
      "runtime": "1:57:00",
      "jumpScares": [
        {
          "time": "0:34:28",
          "type": "minor",
          "description": "The egg’s occupant springs at Kane"
        }
      ]
    }
  ]
}
```

A field marked optional is left out when its value is unknown. It is never `null`.

### Movie

| Field        | Type                 | Optional | Notes                                              |
| ------------ | -------------------- | -------- | -------------------------------------------------- |
| `id`         | string               | no       | `tmdb-` and the movie's TMDB ID. It never changes. |
| `title`      | string               | no       |                                                    |
| `director`   | string               | yes      |                                                    |
| `year`       | string               | yes      | The release year                                   |
| `runtime`    | string, `h:mm:ss`    | yes      | Always more than `0:00:00`                         |
| `jumpScares` | array of jump scares | no       | In time order. Empty when the movie has none.      |

### Jump scare

| Field         | Type               | Optional | Notes                     |
| ------------- | ------------------ | -------- | ------------------------- |
| `time`        | string, `h:mm:ss`  | no       | Time from the movie start |
| `type`        | `major` or `minor` | yes      |                           |
| `description` | string             | yes      |                           |

## Versioning

Clients must ignore fields they don't know, so new optional fields can be added to `v1`. Removing, renaming or changing a field needs `/v2`.
