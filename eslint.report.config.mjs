import tseslint from 'typescript-eslint'
import { FunctionLengthOutsideDescribe } from './scripts/eslint/function-length-outside-describe.mjs'

// Limits from the code-generation skill, plus complexity and max-params, which are chosen. See D5.
const LOOPS = [
  'ForStatement',
  'ForInStatement',
  'ForOfStatement',
  'WhileStatement',
  'DoWhileStatement',
]

const RULES = {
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
      filter: { regex: '^(on[A-Z]|current$)', match: false },
    },
  ],
}

const LANGUAGE = {
  parser: tseslint.parser,
  parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
}
const TESTS = ['src/**/tests/**/*.{ts,tsx}', 'src/testUtils/**/*.{ts,tsx}']

export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [...TESTS, 'src/**/*.d.ts'],
    languageOptions: LANGUAGE,
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: RULES,
  },
  // A describe only groups tests, and its callbacks were most of the function-length warnings in
  // tests, so tests swap the limit for one that skips describe and holds it, hooks and helpers.
  {
    files: TESTS,
    ignores: ['src/**/*.d.ts'],
    languageOptions: LANGUAGE,
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      tests: { rules: { 'max-lines-per-function': FunctionLengthOutsideDescribe.rule } },
    },
    rules: {
      ...RULES,
      'max-lines': ['warn', { max: 240, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': 'off',
      'tests/max-lines-per-function': RULES['max-lines-per-function'],
    },
  },
]
