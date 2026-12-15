import { TEST_FILES } from './test-files.mjs'

// What the code health report needs from Tyto. Every other setting takes its default.
export default {
  testFiles: TEST_FILES,
  eslintConfig: 'eslint.report.config.mjs',
  // A rename or a one-statement rewrite, so lighter than a shape warning at 10.
  eslintRuleWeights: { '@typescript-eslint/naming-convention': 3, 'no-restricted-syntax': 3 },
  // eslint.report.config.mjs checks these, so the judge leaves them out.
  judgeSkipRules: [
    'File length: 120 lines a file, 240 a test file',
    'Function length: 20 lines',
    'Branching: one level per function',
    'Loops: map or forEach over for and while',
    'One class per file',
    'No reassigning or mutating a parameter',
    'Type names ending in Result or Verdict',
    'The Fn suffix on function-valued parameters and properties',
  ],
}
