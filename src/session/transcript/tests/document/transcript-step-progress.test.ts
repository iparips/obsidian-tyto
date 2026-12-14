import { describe, expect, it } from 'vitest'
import { TurnEndingKind } from '../../../../model'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { StepRange } from '../../models/record/step-range'
import {
  aStep,
  documentOf,
  lineOrderIn,
  twoSteps,
} from '../../../../testUtils/transcript-documents'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the turn steps a turn spent', () => {
    it('nests the progress lines each turn step produced, in order', () => {
      const document = documentOf(twoSteps())

      expect(
        lineOrderIn(document, [
          '### Turn step 1',
          '- Globbed - **/a.md - 1 note',
          '### Turn step 2',
          '- Globbed - **/b.md - nothing matched',
        ]),
      ).toBe(true)
    })

    // The document has no turn header beside the line to compare a note
    // against, so a line names its note whatever the turn's target was.
    it('writes the note a line acted on beside its label', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'read it' },
          {
            kind: 'progress',
            lines: [
              {
                label: 'Read',
                detail: '',
                refused: false,
                note: 'Lists/todo.md',
                wroteDirect: false,
              },
            ],
          },
        ],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 0))],
        endings: [new RecordedEnding(0, TurnEndingKind.Replied, 0)],
      })

      expect(document).toContain('- Read - Lists/todo.md')
    })

    // The document is read away from the panel, so the mark is words rather than
    // a colour: an edit the editor cannot take back has to say so in the text.
    it('marks an edit that went straight to the file', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'add milk' },
          {
            kind: 'progress',
            lines: [
              {
                label: 'Edit',
                detail: 'applied',
                refused: false,
                note: 'todo.md',
                wroteDirect: true,
              },
            ],
          },
        ],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 0))],
        endings: [new RecordedEnding(0, TurnEndingKind.Replied, 0)],
      })

      expect(document).toContain(
        '- Edit - applied - todo.md - written directly, undo not available',
      )
    })

    it('nests both progress lines of a turn step that returned two tool calls', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'do both' },
          {
            kind: 'progress',
            lines: [
              { label: 'Edit', detail: 'applied', refused: false, note: null, wroteDirect: false },
              {
                label: 'Edit',
                detail: 'applied again',
                refused: false,
                note: null,
                wroteDirect: false,
              },
            ],
          },
        ],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 1))],
        endings: [new RecordedEnding(0, TurnEndingKind.Replied, 0)],
      })

      expect(document).toContain('- Edit - applied\n- Edit - applied again')
    })
  })
})
