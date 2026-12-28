import { DatabaseSync } from 'node:sqlite';
import { expect, test } from 'vitest';
import { migrate } from '../../../src/data/sqlite/migrate.ts';
import { migrations } from '../../support/database.ts';

function contentsOf(database: DatabaseSync): unknown {
  return {
    schema: database.prepare('SELECT * FROM sqlite_schema').all(),
    history: database.prepare('SELECT * FROM applied_migrations').all(),
    sources: database.prepare('SELECT * FROM sources').all(),
  };
}

function tableNames(database: DatabaseSync): readonly unknown[] {
  const tables = database.prepare("SELECT name FROM sqlite_schema WHERE type = 'table'").all();
  return tables.map((table) => table['name']);
}

test('creates the schema from nothing', () => {
  const database = new DatabaseSync(':memory:');
  migrate(database, migrations);
  expect(tableNames(database)).toEqual(
    expect.arrayContaining(['sources', 'movies', 'jump_scares']),
  );
});

test('changes nothing when run again', () => {
  const database = new DatabaseSync(':memory:');
  migrate(database, migrations);
  database.exec("INSERT INTO sources (id, name) VALUES ('test', 'Test')");
  const before = contentsOf(database);
  migrate(database, migrations);
  expect(contentsOf(database)).toEqual(before);
});

test('applies only the new migrations to an existing database', () => {
  const database = new DatabaseSync(':memory:');
  const first = { name: '1.sql', sql: 'CREATE TABLE one (id INTEGER)' };
  const second = { name: '2.sql', sql: 'CREATE TABLE two (id INTEGER)' };
  migrate(database, [first]);
  migrate(database, [first, second]);
  expect(tableNames(database)).toEqual(['applied_migrations', 'one', 'two']);
});

test('changes nothing when a migration fails', () => {
  const database = new DatabaseSync(':memory:');
  const good = { name: '1.sql', sql: 'CREATE TABLE one (id INTEGER)' };
  const bad = { name: '2.sql', sql: 'CREATE TABLE two (id INTEGER); NOT SQL' };
  expect(() => {
    migrate(database, [good, bad]);
  }).toThrow(/syntax error/);
  expect(tableNames(database)).toEqual([]);
});
