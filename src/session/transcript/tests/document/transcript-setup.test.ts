import { describe, expect, it } from 'vitest'
import { StepRange } from '../../models/record/step-range'
import { aStep, documentOf, lineOrderIn } from '../../../../testUtils/transcript-documents'
import {
  aPanelTurn,
  aProgressEntry,
  aProgressLine,
  aUserEntry,
} from '../../../../testUtils/panel-entries'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the Setup block', () => {
    it('holds the progress lines published before the first model call', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'go' },
          aProgressEntry(
            aProgressLine('Loaded agent instructions', 'vault root'),
            aProgressLine('Globbed', '**/a.md'),
          ),
        ],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(1, 1))],
      })

      expect(
        lineOrderIn(document, [
          '### Setup',
          '- Loaded agent instructions - vault root',
          '### Turn step 1',
          '- Globbed - **/a.md',
        ]),
      ).toBe(true)
    })

    it('is absent when the first model call came before anything was published', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'go' }],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, -1))],
      })

      expect(document).not.toContain('### Setup')
    })

    // A turn refused before its first model call has no step to slice to, so
    // the end of the slice is the session's line count and only its start keeps
    // the previous turn's lines out.
    describe('on a turn that spent no steps', () => {
      const aLine = (label: string) => aProgressLine(label, '')
      const NOTE = 'Journal/09-09-Wed.md'

      const twoTurns = (secondTurnLines: string[]) => [
        aPanelTurn(
          [aUserEntry('first'), aProgressEntry(aLine('Ran a command'), aLine('Edited the note'))],
          NOTE,
        ),
        aPanelTurn(
          [
            aUserEntry('second'),
            ...(secondTurnLines.length === 0
              ? []
              : [aProgressEntry(...secondTurnLines.map(aLine))]),
          ],
          NOTE,
        ),
      ]

      it('prints only its own lines', () => {
        const document = documentOf({
          items: twoTurns(['Loaded agent instructions']),
          steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 1))],
        })

        const setup = document.slice(document.indexOf('### Setup', document.indexOf('second')))
        expect(setup.split('\n').filter((line) => line.startsWith('- '))).toEqual([
          '- Loaded agent instructions',
        ])
      })

      it('leaves the previous turn`s command and edit in the previous turn', () => {
        const document = documentOf({
          items: twoTurns(['Loaded agent instructions']),
          steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 1))],
        })

        const secondTurnAt = document.indexOf('Utterance: second')
        expect(document.slice(secondTurnAt)).not.toContain('- Ran a command')
        expect(document.slice(secondTurnAt)).not.toContain('- Edited the note')
      })

      it('prints no Setup block when it produced no lines of its own', () => {
        const document = documentOf({
          items: twoTurns([]),
          steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 1))],
        })

        expect(document.slice(document.indexOf('Utterance: second'))).not.toContain('### Setup')
      })
    })
  })
})
