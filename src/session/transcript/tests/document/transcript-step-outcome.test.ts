import { describe, expect, it } from 'vitest'
import { TurnEndingKind } from '../../../../model'
import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { StepRange } from '../../models/record/step-range'
import {
  aGlob,
  aPart,
  aStep,
  documentOf,
  turnSectionOf,
  twoSteps,
} from '../../../../testUtils/transcript-documents'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the turn steps a turn spent', () => {
    // The reported defect: a turn that replied has the next turn's work sitting
    // after it in the history, and an unbounded tail swept it into this turn's
    // step. The transcript then showed a stalled turn calling five tools.
    it('leaves the next turns work out of a turn that ended on a reply', () => {
      const document = documentOf({
        items: [
          { kind: 'turn', target: 'todo.md', entries: [{ kind: 'user', text: 'add milk' }] },
          { kind: 'turn', target: 'todo.md', entries: [{ kind: 'user', text: 'ok' }] },
        ],
        history: [
          ChatMessage.user('add milk'),
          ChatMessage.model('I need to load the skill first.'),
          ChatMessage.user('ok'),
          ChatMessage.modelToolCalls([aGlob('**/todo.md')]),
          ChatMessage.toolCallResult('c1', 'todo.md'),
        ],
        steps: [
          new RecordedTurnStep(0, 0, aPart(1), new StepRange(0, 0), new StepRange(0, -1)),
          new RecordedTurnStep(1, 0, aPart(1), new StepRange(2, 2), new StepRange(0, -1)),
        ],
        endings: [
          new RecordedEnding(0, TurnEndingKind.Replied, 0),
          new RecordedEnding(1, TurnEndingKind.Replied, 0),
        ],
      })

      expect(turnSectionOf(document, 1)).not.toContain('glob_notes')
    })

    it('keeps the reply that did end the turn', () => {
      const document = documentOf({
        items: [
          { kind: 'turn', target: 'todo.md', entries: [{ kind: 'user', text: 'add milk' }] },
          { kind: 'turn', target: 'todo.md', entries: [{ kind: 'user', text: 'ok' }] },
        ],
        history: [
          ChatMessage.user('add milk'),
          ChatMessage.model('I need to load the skill first.'),
          ChatMessage.user('ok'),
          ChatMessage.modelToolCalls([aGlob('**/todo.md')]),
        ],
        steps: [
          new RecordedTurnStep(0, 0, aPart(1), new StepRange(0, 0), new StepRange(0, -1)),
          new RecordedTurnStep(1, 0, aPart(1), new StepRange(2, 2), new StepRange(0, -1)),
        ],
        endings: [
          new RecordedEnding(0, TurnEndingKind.Replied, 0),
          new RecordedEnding(1, TurnEndingKind.Replied, 0),
        ],
      })

      expect(turnSectionOf(document, 1)).toContain('I need to load the skill first.')
    })

    // Answered joins Replied in keeping the tail whole: the turn's closing
    // message is the model's own answer, and trimming it would drop the very
    // text the ending put there.
    it('keeps the answer that ended the turn', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'what was the roofing quote' }],
        history: [
          ChatMessage.user('what was the roofing quote'),
          ChatMessage.modelToolCalls([aGlob('Quotes/*.md')]),
          ChatMessage.toolCallResult('c1', 'Quotes/roofing.md'),
          ChatMessage.model('The roofing quote was 12k.'),
        ],
        steps: [aStep(0, new StepRange(0, 1), new StepRange(0, -1))],
        endings: [new RecordedEnding(0, TurnEndingKind.Answered, 0)],
      })

      expect(document).toContain('The roofing quote was 12k.')
    })

    it('trims the harness note from a turn the user cancelled', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'add milk' }],
        history: [
          ChatMessage.user('add milk'),
          ChatMessage.modelToolCalls([aGlob('**/todo.md')]),
          ChatMessage.toolCallResult('c1', 'todo.md'),
          ChatMessage.model('Stopped. Nothing was changed.'),
        ],
        steps: [aStep(0, new StepRange(0, 1), new StepRange(0, -1))],
        endings: [new RecordedEnding(0, TurnEndingKind.Cancelled, 0)],
      })

      expect(document).not.toContain('Stopped. Nothing was changed.')
    })

    it('carries continue on every step but the one that ended the turn', () => {
      const document = documentOf(twoSteps())

      expect(document.match(/- Outcome: continue/g)).toHaveLength(1)
      expect(document).toContain('- Outcome: exhausted')
    })

    it('names stuck apart from exhausted, which the panel shows as one message', () => {
      const document = documentOf({
        entries: [
          { kind: 'user', text: 'open it' },
          { kind: 'error', step: 'chat', text: 'Tyto was refused the same thing twice' },
        ],
        steps: [aStep(0, new StepRange(0, 0), new StepRange(0, -1))],
        endings: [new RecordedEnding(0, TurnEndingKind.Stuck, 0)],
      })

      expect(document).toContain('- Outcome: stuck')
      expect(document).toContain('Error (chat): Tyto was refused the same thing twice')
    })
  })
})
