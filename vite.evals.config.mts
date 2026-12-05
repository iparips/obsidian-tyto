import { existsSync } from 'node:fs'
import { defineConfig } from 'vitest/config'

// bun run does not hand .env to this script, so the key a laptop keeps there is
// loaded here. A variable already set wins, which is how Actions passes its secret.
if (existsSync('.env')) process.loadEnvFile('.env')

// The eval suite alone: real model calls, so never matched by bun run test.
export default defineConfig({
  resolve: {
    alias: {
      obsidian: new URL('./src/testUtils/__mocks__/obsidian.ts', import.meta.url).pathname,
    },
  },
  test: {
    include: ['src/testUtils/evals/**/*.eval.ts'],
    // Node's own fetch reaches the provider; OpenedNoteWait's timers get a window.
    environment: 'node',
    setupFiles: ['src/testUtils/evals/node-window.ts'],
    // Cases running at once: the provider's rate limit, not the machine, sets it.
    maxConcurrency: 4,
    // A backstop: each run is cancelled at RUN_TIMEOUT_MS, and a case needs room for all its runs.
    testTimeout: 3600000,
    hookTimeout: 60000,
    passWithNoTests: true,
  },
  optimizeDeps: {
    exclude: ['obsidian'],
  },
})
