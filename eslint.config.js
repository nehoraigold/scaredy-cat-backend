import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const MAX_FILE_LINES = 150;
const MAX_FUNCTION_LINES = 20;
const MAX_PARAMETERS = 3;

const HONO = {
  regex: '^(hono|@hono)(/|$)',
  message: 'Only src/http/hono may use Hono. Use the interfaces in src/http instead.',
};
const SQLITE = {
  group: ['node:sqlite'],
  message: 'Only the sqlite folders may use SQLite. Use the interfaces instead.',
};
const SCRIPTS = {
  group: ['**/scripts/**'],
  message: 'The server must not depend on the scripts. Move shared code to src instead.',
};
const OUTSIDE_HTTP = {
  group: ['**/data/**', '**/sharing/**', 'node:sqlite'],
  message: 'The HTTP layer must not depend on the database or on sharing.',
};
const OUTSIDE_DOMAIN = {
  group: ['**/data/**', '**/http/**', '**/sharing/**', 'node:*'],
  message: 'The domain must not depend on the database, HTTP or the platform.',
};

export default defineConfig(
  { ignores: ['coverage/', 'data/'] },
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: { allowDefaultProject: ['eslint.config.js'] } },
    },
    rules: {
      'no-console': 'error',
      'max-lines': ['error', MAX_FILE_LINES],
      'max-params': ['error', MAX_PARAMETERS],
      '@typescript-eslint/explicit-module-boundary-types': 'error',
    },
  },
  {
    files: ['src/**/*.ts', 'scripts/**/*.ts'],
    rules: { 'max-lines-per-function': ['error', MAX_FUNCTION_LINES] },
  },
  // For each file, only the last matching `no-restricted-imports` applies.
  {
    files: ['src/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [SCRIPTS, HONO, SQLITE] }] },
  },
  {
    files: ['src/data/sqlite/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [SCRIPTS, HONO] }] },
  },
  {
    files: ['src/domain/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [SCRIPTS, HONO, OUTSIDE_DOMAIN] }] },
  },
  {
    files: ['src/http/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [SCRIPTS, HONO, OUTSIDE_HTTP] }] },
  },
  {
    files: ['src/http/hono/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [SCRIPTS, OUTSIDE_HTTP] }] },
  },
  {
    files: ['scripts/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [HONO, SQLITE] }] },
  },
  {
    files: ['scripts/import/sqlite/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [HONO] }] },
  },
);
