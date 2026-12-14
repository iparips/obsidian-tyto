import { describe, expect, it } from 'vitest'
import { TurnEndingKind } from '../../../../model'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { StepRange } from '../../models/record/step-range'
import { aStep, documentOf, lineOrderIn } from '../../../../testUtils/transcript-documents'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the entries a turn showed', () => {
    it('renders an utterance, a steps list and an error in the order they happened', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'rename it' },
          {
            kind: 'progress',
            lines: [
              {
                label: 'Globbed',
                detail: '**/*.md',
                refused: false,
                note: null,
                wroteDirect: false,
              },
            ],
          },
          { kind: 'error', step: 'chat', text: 'Tyto ran out of steps' },
        ],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 0))],
        endings: [new RecordedEnding(0, TurnEndingKind.Exhausted, 0)],
      })

      expect(
        lineOrderIn(document, ['Utterance: rename it', '- Globbed - **/*.md', 'Error (chat)']),
      ).toBe(true)
    })

    it('renders an answer with its sources', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'what did I write' },
          { kind: 'answer', text: 'you wrote about the budget', sources: ['a.md', 'b.md'] },
        ],
      })

      expect(document).toContain('Answer: you wrote about the budget')
      expect(document).toContain('Sources: a.md, b.md')
    })

    it('renders a choice with what was picked and what was offered', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'open it' },
          { kind: 'choice', candidates: ['a.md', 'b.md'], pending: false, text: 'Chose a.md' },
        ],
      })

      expect(document).toContain('Choice: Chose a.md')
      expect(document).toContain('Offered: a.md, b.md')
    })

    it('renders a question with what was answered', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'tidy it' },
          { kind: 'question', pending: false, suggestions: [], text: 'Which section?' },
        ],
      })

      expect(document).toContain('Question: Which section?')
      expect(document).not.toContain('Still waiting on the user')
    })

    it('renders a cancellation, a warning and resolved instructions', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'go' },
          { kind: 'instructions', text: 'Loaded agent instructions - vault root' },
          { kind: 'warning', text: 'Tyto is taking longer than usual' },
          { kind: 'cancelled', text: 'Stopped. Nothing was changed.' },
        ],
      })

      expect(document).toContain('- Loaded agent instructions - vault root')
      expect(document).toContain('- Warned - Tyto is taking longer than usual')
      expect(document).toContain('Cancelled: Stopped. Nothing was changed.')
    })

    it('renders the restored line, which is what marks where a session came back', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'go' },
          { kind: 'restored', text: 'Session restored from 2026-09-11 14:32 AEST.' },
        ],
      })

      expect(document).toContain('- Session restored from 2026-09-11 14:32 AEST.')
    })

    it('marks the refused steps, which is what a turn that went nowhere is made of', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'open it' },
          {
            kind: 'progress',
            lines: [
              {
                label: 'Refused',
                detail: 'not chosen by the user',
                refused: true,
                note: null,
                wroteDirect: false,
              },
            ],
          },
        ],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, 0))],
      })

      expect(document).toContain('- Refused - not chosen by the user - refused')
    })
  })
})
