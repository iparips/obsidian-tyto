import { EVAL_MODEL, EVAL_REASONING_EFFORT } from '../../eval-config'
import { SuiteRun } from '../../suite-run/suite-run'
import { SampleVault } from '../../vault/sample-vault'

export const TARGET = 'Journal/11-19-Thu.md'
export const DAILY_TODAY = 'Journal/11-19-Thu.md'
export const OTHER = 'Projects/garden.md'
// The transcript's Plugin row RunSession builds from SUITE_RUN.
export const VERSION = '0.5.6, eval at abc1234'
export const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: EVAL_MODEL,
  reasoningEffort: EVAL_REASONING_EFFORT,
  pluginVersion: '0.5.6',
  startedAt: new Date(2026, 10, 19, 9),
}

// eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
export const sampleVault = (): SampleVault => {
  const notes: Record<string, string> = {
    [TARGET]: '# 11-19-Thu\n\n## Log\n',
    [OTHER]: '# Garden\n',
    '0 - Meta/Skills/lists/SKILL.md':
      '---\nname: lists\ndescription: How to add to a list.\n---\nbody',
    '0 - Meta/Skills/journal/SKILL.md':
      '---\nname: journal\ndescription: How to write a journal.\n---\nbody',
  }
  const files = Object.fromEntries(
    Object.entries(notes).map(([path, text]) => [`/evals/vault/${path}`, text]),
  )
  files['/evals/vault/.obsidian/daily-notes.json'] = JSON.stringify({
    folder: 'Journal',
    format: 'MM-DD-ddd',
  })
  const modified = Object.keys(notes)
    .map((path) => `'${path}': '2026-11-18T10:00'`)
    .join('\n')
  const attempt = SampleVault.fromFiles(files, modified)
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}
