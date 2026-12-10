import { describe, expect, it } from 'vitest'
import { FailureReport } from '../failure-report'
import { CaseTally } from '../case-tally'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunFailed, RunOutcome, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'

const CASE = anEvalCase({
  id: 'mornington-walk',
  group: 'questions-about-my-notes',
  testIntent: 'Finds the walk by date',
  rationale: '- Only Week-46 holds it',
  utterances: ['Which walk did I do'],
})
const broken = (actual: string) =>
  new RunFailed([CheckedAssertion.broken('conversation', 'answer.contains', 'Saltmarsh', actual)])

const reportOf = (outcomes: RunOutcome[]) =>
  FailureReport.build(CaseTally.of(CASE, outcomes, []), 'evals/results/run')

describe('FailureReport', () => {
  describe('build', () => {
    it('names the case, the tally, the issue and each failed run with its log and transcript', () => {
      expect(reportOf([broken('Kestrel Ridge'), new RunPassed([])])).toBe(
        [
          'questions-about-my-notes/mornington-walk: Finds the walk by date',
          'Rationale:',
          '  - Only Week-46 holds it',
          'Utterance: Which walk did I do',
          'fail: 1 of 2 completed runs passed, threshold 0.8, 0 errored',
          'Issue: conversation.answer.contains broke in 1 of 2 runs: expected Saltmarsh, got Kestrel Ridge',
          'Run 1: failed',
          '  conversation.answer.contains: expected Saltmarsh, got Kestrel Ridge',
          '  log: evals/results/run/questions-about-my-notes/mornington-walk/run-1.md',
          '  transcript: evals/results/run/questions-about-my-notes/mornington-walk/run-1-transcript.md',
        ].join('\n'),
      )
    })

    it('numbers each utterance of a several-utterance case', () => {
      const evalCase = anEvalCase({ ...CASE, utterances: ['What was hard', 'Tell me more'] })

      const report = FailureReport.build(CaseTally.of(evalCase, [broken('x')], []), null)

      expect(report.split('\n').slice(3, 6)).toEqual([
        'Utterances:',
        '  1. What was hard',
        '  2. Tell me more',
      ])
    })

    it('cuts an actual past 600 characters, saying how many were dropped', () => {
      const report = reportOf([broken('x'.repeat(650))])

      expect(report).toContain(`got ${'x'.repeat(600)}… (50 characters dropped)`)
    })

    it('builds no report for a passing case', () => {
      expect(reportOf([new RunPassed([])])).toBe('')
    })
  })
})
