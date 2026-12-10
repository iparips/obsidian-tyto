import { describe, expect, it } from 'vitest'
import { CaseSection } from '../case-section'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed, RunPassed } from '../../check/run-outcome'
import { CaseTally } from '../../report/case-tally'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const CASE = anEvalCase({ id: 'mornington-walk', group: 'questions-about-my-notes', runs: 2 })
const BROKEN = CheckedAssertion.broken('conversation', 'answer.contains', 'Saltmarsh', 'Kestrel')

const tallyOf = (...outcomes: (RunPassed | RunFailed | RunErrored)[]) =>
  CaseTally.of(
    CASE,
    outcomes,
    outcomes.map(() => aRunRecord()),
  )

const linesOf = (html: string, ...prefixes: string[]) =>
  html.split('\n').filter((line) => prefixes.some((prefix) => line.startsWith(prefix)))

describe('CaseSection', () => {
  describe('build', () => {
    it('opens a failing case, its summary naming the pass count and the issue', () => {
      const html = CaseSection.build(tallyOf(new RunPassed([]), new RunFailed([BROKEN])))

      expect([
        linesOf(html, '<details class="case'),
        linesOf(
          html,
          '<summary><span class="verdict">pass</span>',
          '<summary><span class="verdict">fail</span>',
        ),
      ]).toEqual([
        ['<details class="case fail" id="questions-about-my-notes--mornington-walk" open>'],
        [
          '<summary><span class="verdict">fail</span> <span class="id">mornington-walk</span> <span class="rate">1 of 2 passed</span> <span class="issue">conversation.answer.contains broke in 1 of 2 runs: expected Saltmarsh, got Kestrel</span> </summary>',
        ],
      ])
    })

    it('leaves a passing case closed, with no issue', () => {
      const html = CaseSection.build(tallyOf(new RunPassed([]), new RunPassed([])))

      expect([
        linesOf(html, '<details class="case'),
        linesOf(
          html,
          '<summary><span class="verdict">pass</span>',
          '<summary><span class="verdict">fail</span>',
        ),
      ]).toEqual([
        ['<details class="case pass" id="questions-about-my-notes--mornington-walk">'],
        [
          '<summary><span class="verdict">pass</span> <span class="id">mornington-walk</span> <span class="rate">2 of 2 passed</span> </summary>',
        ],
      ])
    })

    it('reads as the run log does: intent, rationale, given, when, then the runs', () => {
      const html = CaseSection.build(tallyOf(new RunPassed([])))

      expect(linesOf(html, '<h3>')).toEqual([
        '<h3>Test intent</h3>',
        '<h3>Rationale</h3>',
        '<h3>Given</h3>',
        '<h3>When</h3>',
        '<h3>Runs</h3>',
      ])
    })

    it('prints a single utterance as a quote', () => {
      const html = CaseSection.build(tallyOf(new RunPassed([])))

      expect(linesOf(html, '<blockquote>')).toEqual(['<blockquote>do the thing</blockquote>'])
    })

    it('numbers each utterance of a several-utterance case', () => {
      const evalCase = anEvalCase({ ...CASE, utterances: ['What was hard', 'Tell me more'] })

      const html = CaseSection.build(CaseTally.of(evalCase, [new RunPassed([])], [aRunRecord()]))

      expect(linesOf(html, '<blockquote>')).toEqual([
        '<blockquote><ol><li>What was hard</li><li>Tell me more</li></ol></blockquote>',
      ])
    })

    it('counts errored runs apart from the pass count', () => {
      const html = CaseSection.build(tallyOf(new RunPassed([]), new RunErrored('timed out')))

      expect(html).toContain('<span class="rate">1 of 1 passed, 1 errored</span>')
    })

    it('holds one section per run', () => {
      const html = CaseSection.build(tallyOf(new RunPassed([]), new RunFailed([BROKEN])))

      expect(linesOf(html, '<details class="run')).toEqual([
        '<details class="run passed">',
        '<details class="run failed" open>',
      ])
    })
  })
})
