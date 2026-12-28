import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const MAX_FILE_LINES = 150;
const MAX_FUNCTION_LINES = 20;
const MAX_PARAMETERS = 3;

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
    files: ['src/**/*.ts'],
    rules: { 'max-lines-per-function': ['error', MAX_FUNCTION_LINES] },
  },
  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/data/**', '**/http/**', 'node:*', 'hono', 'hono/*'],
              message: 'The domain must not depend on the database, HTTP or the platform.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/http/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/data/**', 'node:sqlite'],
              message: 'The HTTP layer must use a domain interface instead of the database.',
            },
          ],
        },
      ],
    },
  },
);
