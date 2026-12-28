# API

Read-only JSON. Only `GET` and `HEAD` are allowed.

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

### Checking for changes

Each response has an `ETag` header. Save it with the list, and send it back in `If-None-Match` next time. If the list hasn't changed, the answer is `304` with no body.

## Errors

```json
{ "error": { "code": "not_found", "message": "There is nothing at this address." } }
```

Use `code` in programs. The wording of `message` can change.

| Status | `code`               | When                                                             |
| ------ | -------------------- | ---------------------------------------------------------------- |
| 400    | `bad_request`        | The request isn't valid                                          |
| 404    | `not_found`          | The address doesn't exist                                        |
| 405    | `method_not_allowed` | The method isn't `GET` or `HEAD`                                 |
| 500    | `internal_error`     | Something failed on the server. The details are only in its log. |

## Versioning

Clients must ignore fields they don't know, so new optional fields can be added to `v1`. Removing, renaming or changing a field needs `/v2`.
