CREATE TABLE sources (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  url TEXT
) STRICT;

CREATE TABLE movies (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL CHECK (title <> ''),
  director TEXT,
  year INTEGER,
  runtime_seconds INTEGER CHECK (runtime_seconds > 0),
  source_id TEXT NOT NULL REFERENCES sources (id)
) STRICT;

CREATE TABLE jump_scares (
  id INTEGER PRIMARY KEY,
  movie_id TEXT NOT NULL REFERENCES movies (id) ON DELETE CASCADE,
  time_seconds INTEGER NOT NULL CHECK (time_seconds >= 0),
  type TEXT CHECK (type IN ('major', 'minor')),
  description TEXT,
  source_id TEXT NOT NULL REFERENCES sources (id)
) STRICT;

CREATE INDEX jump_scares_by_movie_and_time ON jump_scares (movie_id, time_seconds);
