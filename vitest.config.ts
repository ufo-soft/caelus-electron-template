// Tests are pure logic run in Node, so this stays apart from vite.config.ts: no Vue plugin, no
// Electron, and the repository root, not the renderer, as the root.
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { include: ['src/**/*.test.ts', 'scripts/*.test.mjs'] },
})
