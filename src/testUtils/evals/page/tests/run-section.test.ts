import { describe, expect, it } from 'vitest'
import { RunSection } from '../run-section'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunErrored, RunFailed, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

const CASE = anEvalCase({ id: 'mornington-walk', group: 'questions-about-my-notes' })
const HELD = CheckedAssertion.held('conversation', 'ending', 'answered', 'answered')
const BROKEN = CheckedAssertion.broken('conversation', 'answer.contains', 'Saltmarsh', '<Kestrel>')

const linesOf = (html: string, prefix: string) =>
  html.split('\n').filter((line) => line.startsWith(prefix))

describe('RunSection', () => {
  describe('build', () => {
    it('opens a failed run, with its broken assertions first and marked', () => {
      const html = RunSection.build(CASE, 2, aRunRecord(), new RunFailed([HELD, BROKEN]))

      expect([linesOf(html, '<details'), linesOf(html, '<tr')]).toEqual([
        ['<details class="run failed" open>'],
        [
          '<tr><th>Pass</th><th>Section</th><th>Assertion</th><th>Expected</th><th>Actual</th></tr>',
          '<tr class="broken"><td>no</td><td>conversation</td><td>answer.contains</td><td>Saltmarsh</td><td>&lt;Kestrel&gt;</td></tr>',
          '<tr><td>yes</td><td>conversation</td><td>ending</td><td>answered</td><td>answered</td></tr>',
        ],
      ])
    })

    it('leaves a passed run closed', () => {
      const html = RunSection.build(CASE, 1, aRunRecord(), new RunPassed([HELD]))

      expect(linesOf(html, '<details')).toEqual(['<details class="run passed">'])
    })

    it('names the reason of an errored run in place of the table', () => {
      const html = RunSection.build(CASE, 1, aRunRecord(), new RunErrored('API responded 429'))

      expect(linesOf(html, '<p>Not')).toEqual([
        '<p>Not checked: the run errored: API responded 429</p>',
      ])
    })

    it('links the run log and the transcript inside the results folder', () => {
      const html = RunSection.build(CASE, 2, aRunRecord(), new RunPassed([]))

      expect(linesOf(html, '<p><a')).toEqual([
        '<p><a href="questions-about-my-notes/mornington-walk/run-2.md">Run log</a> <a href="questions-about-my-notes/mornington-walk/run-2-transcript.md">Transcript</a></p>',
      ])
    })

    it('shows the vault diff of a run that changed a note', () => {
      const record = aRunRecord({
        notesBefore: new Map([['Inbox.md', '- a\n']]),
        notesAfter: new Map([['Inbox.md', '- a\n- <b>\n']]),
      })

      const html = RunSection.build(CASE, 1, record, new RunPassed([]))

      expect(html).toContain('+- &lt;b&gt;')
    })

    it('says a run changed nothing', () => {
      const html = RunSection.build(CASE, 1, aRunRecord(), new RunPassed([]))

      expect(linesOf(html, '<p>The')).toEqual(['<p>The run changed nothing.</p>'])
    })
  })
})
