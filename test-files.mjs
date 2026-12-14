// Tyto's test code: coverage leaves it out, ESLint holds it to test limits, and the report
// files it under Test files. The eval harness under src/testUtils/evals is source.
export const TEST_FILES = [
  'src/**/tests/**/*.{ts,tsx}',
  'src/testUtils/*.{ts,tsx}',
  'src/testUtils/!(evals)/**/*.{ts,tsx}',
  'src/**/*.eval.ts',
]
