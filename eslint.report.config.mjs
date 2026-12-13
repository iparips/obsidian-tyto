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
