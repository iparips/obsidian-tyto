import { describe, expect, it } from 'vitest'
import { RunLog } from '../run-log'
import { SuiteRun } from '../../suite-run/suite-run'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: true,
  provider: 'mistral',
  model: 'mistral-medium-latest',
  reasoningEffort: '',
  pluginVersion: '0.5.6',
  startedAt: new Date(2026, 11, 5),
}
const CASE = anEvalCase({
  id: 'mornington-walk',
  group: 'questions-about-my-notes',
  testIntent: 'Finds the walk',
  rationale: '- Only Week-46 holds it',
  target: '1 - Journal/Weekly/Week-47/11-19-Thu.md',
  utterances: ['Which walk did I do in Mornington last week'],
  runs: 5,
})
const HELD = CheckedAssertion.held('conversation', 'ending', 'answered', 'answered')
const BROKEN = CheckedAssertion.broken(
  'conversation',
  'answer.contains',
  'Saltmarsh',
  'Kestrel | Ridge',
)

const logOf = (outcome: RunFailed | RunErrored, record = aRunRecord()) =>
  new RunLog(SUITE_RUN, true).build(CASE, 3, record, outcome)

describe('RunLog', () => {
  describe('build', () => {
    // eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
    it('lays out a failed run: case, intent, rationale, given, when, then, diff and transcript', () => {
      expect(logOf(new RunFailed([BROKEN])).split('\n')).toEqual([
        '# Questions about my notes: mornington-walk, run 3 of 5: failed',
        '',
        'Commit abc1234, with uncommitted changes. Model mistral-medium-latest.',
        '',
        '## Test intent',
        '',
        'Finds the walk',
        '',
        '## Rationale',
        '',
        '- Only Week-46 holds it',
        '',
        '## Given',
        '',
        '- Today: Thursday 2026-11-19',
        '- Target: 1 - Journal/Weekly/Week-47/11-19-Thu.md',
        '- Open mode: confirm',
        '',
        '## When',
        '',
        '> Which walk did I do in Mornington last week',
        '',
        '## Then',
        '',
        '| Pass | Section | Assertion | Expected | Actual |',
        '| ---- | ------- | --------- | -------- | ------ |',
        '| no | conversation | answer.contains | Saltmarsh | Kestrel \\| Ridge |',
        '',
        '## Spend',
        '',
        '0 model calls, 0 tool calls, 0.0 s of model time. 0 prompt and 0 completion tokens. Refusals: none. Cost $0.000.',
        '',
        '## Vault diff',
        '',
        'The run changed nothing.',
        '',
        '## Transcript',
        '',
        '[run-3-transcript.md](run-3-transcript.md)',
      ])
    })

    it('lists every assertion of a failed run, broken ones first', () => {
      expect(logOf(new RunFailed([HELD, BROKEN]))).toContain(
        [
          '| Pass | Section | Assertion | Expected | Actual |',
          '| ---- | ------- | --------- | -------- | ------ |',
          '| no | conversation | answer.contains | Saltmarsh | Kestrel \\| Ridge |',
          '| yes | conversation | ending | answered | answered |',
        ].join('\n'),
      )
    })

    it('numbers each utterance of a several-utterance case under When', () => {
      const evalCase = anEvalCase({ ...CASE, utterances: ['What was hard', 'Tell me more'] })

      const log = new RunLog(SUITE_RUN, true).build(
        evalCase,
        3,
        aRunRecord(),
        new RunFailed([BROKEN]),
      )

      expect(log).toContain('## When\n\n> 1. What was hard\n> 2. Tell me more\n')
    })

    it('says the transcript was not kept when the run was printed', () => {
      const log = new RunLog(SUITE_RUN, false).build(CASE, 3, aRunRecord(), new RunFailed([BROKEN]))

      expect(log).toMatch(/## Transcript\n\nNot kept: add --report to write it\.$/)
    })

    it('names the provider failure of an errored run in place of the table', () => {
      expect(logOf(new RunErrored('API responded 429: slow down'))).toContain(
        'Not checked: the run errored: API responded 429: slow down',
      )
    })

    it('adds the Spend section to an errored run too', () => {
      expect(logOf(new RunErrored('API responded 429: slow down'))).toContain(
        '## Spend\n\n0 model calls, 0 tool calls, 0.0 s of model time.',
      )
    })

    it('puts the vault diff in a diff fence', () => {
      const record = aRunRecord({
        notesBefore: new Map([['a.md', 'one\n']]),
        notesAfter: new Map([['a.md', 'two\n']]),
      })

      expect(logOf(new RunFailed([BROKEN]), record)).toMatch(
        /## Vault diff\n\n```diff\n[\s\S]*-one\n\+two\n```\n/,
      )
    })
  })
})
