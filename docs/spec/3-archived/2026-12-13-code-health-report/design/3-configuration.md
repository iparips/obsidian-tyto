---
created: 2026-12-13
updated: 2026-12-13
---

# Configuration

## package.json

- Dev dependencies, exact versions: @vitest/coverage-v8 4.1.12, matching the installed vitest, and fallow 3.57.0. Add with bun add -d -E so bun.lock records them.
- Script: "report": "bun scripts/report.mjs", after "evals".
- ccsh is not a dependency, per D4.

## vite.config.mts

Inside test, after passWithNoTests:

```typescript
    // Off for bun run test. The report turns it on with --coverage.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/tests/**', 'src/testUtils/**', '**/*.d.ts'],
      reporter: ['json', 'lcov', 'html', 'text-summary'],
      reportsDirectory: 'reports/coverage',
    },
```

Vitest's key is reporter, not reporters. reportOnFailure stays at its default, false, so failing tests write no coverage and the script's rule for a failed input applies.

## eslint.report.config.mjs (new)

At the repo root. Run only with --config, which replaces the main config rather than extending it, so it declares its own parser and plugin.

```javascript
import tseslint from 'typescript-eslint'

// Limits from the code-generation skill, plus complexity and max-params, which are chosen. See D5.
const LOOPS = [
  'ForStatement',
  'ForInStatement',
  'ForOfStatement',
  'WhileStatement',
  'DoWhileStatement',
]

export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/tests/**', 'src/testUtils/**', 'src/**/*.d.ts'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: {
      'max-lines': ['warn', { max: 120, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['warn', { max: 20, skipBlankLines: true, skipComments: true }],
      'max-depth': ['warn', 1],
      complexity: ['warn', 10],
      'max-params': ['warn', 4],
      'max-classes-per-file': ['warn', 1],
      'no-param-reassign': ['warn', { props: true }],
      'no-restricted-syntax': [
        'warn',
        ...LOOPS.map((selector) => ({ selector, message: 'Prefer map or forEach.' })),
      ],
      '@typescript-eslint/naming-convention': [
        'warn',
        {
          selector: 'typeLike',
          format: null,
          custom: { regex: '(Result|Verdict)$', match: false },
        },
        {
          selector: ['parameter', 'classProperty', 'typeProperty', 'parameterProperty'],
          types: ['function'],
          format: null,
          suffix: ['Fn'],
          filter: { regex: '^on[A-Z]', match: false },
        },
      ],
    },
  },
]
```

- The Fn rule leaves out object-literal properties, which would flag every inline handler map.
- types: ['function'] needs type information, hence projectService.
- The main lint passes this file as it stands.

## eslint.config.mjs

Line 13: ignores becomes ['node_modules/', 'main.js', 'reports/']. Without it, the main lint walks the coverage HTML report's JavaScript. scripts/report.mjs needs no entry in the Node scripts block at line 19: a stub using spawnSync, node:fs, process and console lints clean.

## .gitignore

After the coverage line at 20:

```text
# Code health report output, rewritten by every bun run report.
reports/
.fallow/
```

reports/ also keeps prettier out, since prettier 3 reads .gitignore, and keeps fallow out, which honours it too. .fallow/ writes its own .gitignore of a single star; the root entry says so where a reader looks. That coverage line stays for anyone running vitest --coverage outside the report.
