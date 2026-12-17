import { readdirSync } from 'node:fs'
import obsidianmd from 'eslint-plugin-obsidianmd'
import { TEST_FILES } from './test-files.mjs'
import { FunctionLengthOutsideDescribe } from './scripts/eslint/function-length-outside-describe.mjs'

// Every folder under src is a package, entered through its index.ts. testUtils
// is the exception: it has no index, and tests import it by path.
const PACKAGES = readdirSync(`${import.meta.dirname}/src`, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== 'testUtils')
  .map((entry) => entry.name)
  .join('|')

const LOOPS = [
  'ForStatement',
  'ForInStatement',
  'ForOfStatement',
  'WhileStatement',
  'DoWhileStatement',
].map((selector) => ({ selector, message: 'Prefer map or forEach.' }))

// Preact passes DOM events through, so onChange on a text field fires on
// blur. Component props named onChange are callbacks and stay legal.
const ON_CHANGE = {
  selector: "JSXOpeningElement[name.name=/^[a-z]/] > JSXAttribute[name.name='onChange']",
  message: 'Preact fires onChange on blur. Use onInput on a text field.',
}

const HOOK_IN_TSX = 'Define a hook in a .ts file under hooks/, where it is held to 20 lines.'

// The code-generation skill's limits, plus complexity and max-params, which are
// chosen. Every one fails the build, for source and test code alike (D8).
const RULES = {
  'max-lines': ['error', { max: 120, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 20, skipBlankLines: true, skipComments: true }],
  'max-depth': ['error', 1],
  complexity: ['error', 10],
  'max-params': ['error', 4],
  'max-classes-per-file': ['error', 1],
  'no-param-reassign': ['error', { props: true }],
  'no-restricted-syntax': ['error', ...LOOPS],
  '@typescript-eslint/naming-convention': [
    'error',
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
      filter: { regex: '^(on[A-Z]|current$)', match: false },
    },
  ],
}

export default [
  {
    ignores: ['node_modules/', 'main.js', 'reports/', 'coverage/'],
  },
  ...obsidianmd.configs.recommended,
  {
    // Build scripts run in Node, never in the app, so the mobile-API and
    // console rules that protect plugin code do not apply to them.
    files: [
      'version-bump.mjs',
      'scripts/evals.mjs',
      'scripts/coverage-gate.mjs',
      'vite.config.mts',
      'vite.evals.config.mts',
    ],
    languageOptions: {
      globals: { process: 'readonly' },
    },
    rules: {
      'obsidianmd/no-nodejs-modules': 'off',
      'obsidianmd/rule-custom-message': 'off',
    },
  },
  {
    files: ['**/*.{ts,cts,mts,tsx}'],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['vite.config.mts', 'vite.evals.config.mts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { args: 'none' }],
      '@typescript-eslint/no-empty-function': 'off',
      'no-prototype-builtins': 'off',
      // The static methods here are `this`-free helpers, written to be
      // passed to map and flatMap. Binding them would say the opposite.
      '@typescript-eslint/unbound-method': ['error', { ignoreStatic: true }],
      // Sentence case, except that Tyto is the plugin's name.
      'obsidianmd/ui/sentence-case': ['error', { brands: ['Tyto', 'Obsidian', 'Mistral'] }],
    },
  },
  {
    // Code outside a package enters it through its index, which lists what it
    // offers. Models are imported by path, and views through views/index.ts.
    // The eval harness source enters packages through their index, as any source does.
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      'src/testUtils/*.{ts,tsx}',
      'src/testUtils/!(evals)/**',
      'src/testUtils/evals/**/tests/**',
      'src/**/*.eval.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: `^(\\.{1,2}/)+(${PACKAGES})/(?!([^/]+/)*models/)(?!views$)`,
              message: "Import from the package's index, a models file or the views index.",
            },
            {
              regex: '^(\\.{1,2}/)*\\.{1,2}(/index)?$',
              message: 'A package never imports its own index. Import the file.',
            },
          ],
        },
      ],
    },
  },
  {
    // typescript-eslint's recommended settings, which obsidianmd's preset turns off or
    // down to warn. Its no-misused-promises stays off: obsidianmd/no-misused-promises
    // replaces it, and report.config.mjs records that in gates.
    files: ['**/*.{ts,cts,mts,tsx}'],
    rules: {
      '@typescript-eslint/ban-ts-comment': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-require-imports': 'error',
      '@typescript-eslint/no-unused-expressions': [
        'error',
        { allowShortCircuit: false, allowTaggedTemplates: false, allowTernary: false },
      ],
      '@typescript-eslint/require-await': 'error',
      'prefer-const': ['error', { destructuring: 'any', ignoreReadBeforeAssign: false }],
    },
  },
  // A later no-restricted-syntax replaces an earlier one's options rather than
  // adding to them, so every block that sets it lists the loops and ON_CHANGE again.
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error', ...LOOPS, ON_CHANGE],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...TEST_FILES, 'src/**/*.d.ts'],
    rules: RULES,
  },
  {
    // Markup is long but shallow, so a component gets 60 lines; branching is
    // still held to 10. A hook defined in a .tsx file would shelter under that
    // limit, so none may be (D3.8).
    files: ['src/**/*.tsx'],
    ignores: TEST_FILES,
    rules: {
      'max-lines-per-function': ['error', { max: 60, skipBlankLines: true, skipComments: true }],
      'no-restricted-syntax': [
        'error',
        ...LOOPS,
        ON_CHANGE,
        { selector: 'FunctionDeclaration[id.name=/^use[A-Z]/]', message: HOOK_IN_TSX },
        { selector: 'VariableDeclarator[id.name=/^use[A-Z]/]', message: HOOK_IN_TSX },
      ],
    },
  },
  {
    // A describe only groups tests, and its callbacks were most of the function-length
    // findings in tests, so tests swap the limit for one that skips describe and holds
    // it, hooks and helpers.
    files: TEST_FILES,
    ignores: ['src/**/*.d.ts'],
    plugins: {
      tests: { rules: { 'max-lines-per-function': FunctionLengthOutsideDescribe.rule } },
    },
    rules: {
      ...RULES,
      'max-lines': ['error', { max: 240, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': 'off',
      'tests/max-lines-per-function': RULES['max-lines-per-function'],
      'no-restricted-syntax': ['error', ...LOOPS, ON_CHANGE],
    },
  },
  {
    // Test code is typed by its doubles rather than by the API. `vi.fn()` is
    // `any` by construction, `expect(fake.method)` is how Vitest asserts on a
    // call, and a parked promise left unsettled is often the case under test.
    // The rules that police those shapes say nothing useful here.
    files: TEST_FILES,
    rules: {
      '@typescript-eslint/unbound-method': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      '@typescript-eslint/await-thenable': 'off',
    },
  },
  {
    // This file stands in for Obsidian, so it cannot reach for Obsidian's
    // own globals: createDiv() is the thing it is mocking, and so is the
    // moment Obsidian bundles, which only the mock imports from the package.
    files: ['src/testUtils/__mocks__/**/*.ts'],
    rules: {
      'obsidianmd/prefer-create-el': 'off',
      '@typescript-eslint/no-restricted-imports': 'off',
    },
  },
  {
    // moment is a dev dependency only: the obsidian mock re-exports it in
    // place of the copy Obsidian bundles, and the plugin never ships it.
    files: ['package.json'],
    rules: {
      'depend/ban-dependencies': ['error', { allowed: ['moment'] }],
    },
  },
  {
    // A test naming the config folder it writes its fixture into is stating
    // the path under test, not reading the user's configured one.
    files: ['**/tests/**/*.{ts,tsx}'],
    rules: {
      'obsidianmd/hardcoded-config-path': 'off',
    },
  },
  {
    // A fake builds the minimal TFile its subject reads. The rule's advice is
    // to narrow with instanceof, which a test double has no real file to be.
    files: TEST_FILES,
    rules: {
      'obsidianmd/no-tfile-tfolder-cast': 'off',
    },
  },
  {
    // The eval suite runs in Node, never in the app: it writes its results
    // folder to disk and asks git which commit it ran.
    files: [
      'src/testUtils/evals/suite.eval.ts',
      'src/testUtils/evals/results/results-folder.ts',
      'src/testUtils/evals/suite-run/git-state.ts',
      'src/testUtils/evals/results/tests/**/*.ts',
    ],
    rules: {
      'obsidianmd/no-nodejs-modules': 'off',
    },
  },
  {
    // requestUrl exists to bypass CORS, and RequestUrlParam carries no signal.
    // Cancelling a turn aborts the request in flight, which is what makes a
    // cancel immediate rather than a wait for the model to finish, so moving
    // to requestUrl would trade a user-visible behaviour for a rule.
    //
    // The CORS the rule protects against is not in play: api.mistral.ai
    // answers a preflight with access-control-allow-origin *, so fetch reaches
    // it from desktop and mobile alike.
    files: ['src/model/providers/mistral-provider.ts'],
    rules: {
      'no-restricted-globals': 'off',
    },
  },
]
