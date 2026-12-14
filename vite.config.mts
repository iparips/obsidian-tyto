import { defineConfig } from 'vitest/config'
import { TEST_FILES } from './test-files.mjs'

export default defineConfig({
  resolve: {
    alias: {
      obsidian: new URL('./src/testUtils/__mocks__/obsidian.ts', import.meta.url).pathname,
    },
  },
  test: {
    // A worktree under .claude is a second checkout, and the default glob walks
    // it: vitest reads no .gitignore, so another branch's failures land here.
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'scripts/**/tests/*.test.mjs'],
    environment: 'happy-dom',
    testTimeout: 10000,
    hookTimeout: 10000,
    teardownTimeout: 5000,
    globals: true,
    passWithNoTests: true,
    // Off for bun run test. The report turns it on with --coverage.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [...TEST_FILES, '**/*.d.ts'],
      reporter: ['json', 'lcov', 'html', 'text-summary'],
      reportsDirectory: 'reports/coverage',
    },
  },
  optimizeDeps: {
    exclude: ['obsidian'],
  },
})
