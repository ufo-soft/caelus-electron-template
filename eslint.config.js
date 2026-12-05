// The recommended rule sets and nothing else: there is no rule here to argue about. Prettier owns
// formatting, so the formatting rules are turned off. Vue files are type-checked by vue-tsc and
// formatted by Prettier, and are not linted.
import eslint from '@eslint/js'
import prettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['dist/', 'node_modules/', '**/*.vue']),
  eslint.configs.recommended,
  tseslint.configs.recommended,
  // repo scripts are plain Node
  { files: ['scripts/**'], languageOptions: { globals: { console: 'readonly', process: 'readonly' } } },
  prettier,
)
