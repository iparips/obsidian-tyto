import { describe, expect, it } from 'vitest'
import {
  documentOf,
  lineOrderIn,
  turnOf,
  twoSteps,
} from '../../../../testUtils/transcript-documents'
import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { RecordedRequest } from '../../models/record/recorded-request'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('the transcription time', () => {
    it('writes it beneath a spoken utterance', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'add bananas', transcriptionMs: 1800 }],
      })

      expect(document).toContain('Utterance: add bananas\nTranscription: 1.8 s')
    })

    it('writes the utterance line alone when the utterance was typed', () => {
      const document = documentOf({ entries: [{ kind: 'user', text: 'add bananas' }] })

      expect(document).not.toContain('Transcription:')
    })

    it('writes it beneath the error when the transcription failed', () => {
      const document = documentOf({
        items: [
          {
            kind: 'error',
            step: 'transcription',
            text: 'API responded 503: upstream timeout',
            retryable: true,
            transcriptionMs: 12000,
          },
        ],
      })

      expect(document).toContain(
        'Error (transcription): API responded 503: upstream timeout\nTranscription: 12.0 s',
      )
    })
  })

  // What precedes the first turn belongs to none and was once dropped. A
  // session restored before the user spoke is that case.
  describe('the entries before the first turn', () => {
    it('writes a restore that arrived before the user spoke', () => {
      const document = documentOf({
        items: [
          { kind: 'restored', text: 'Session restored.' },
          ...turnOf([{ kind: 'user', text: 'add milk' }]),
        ],
      })

      expect(document).toContain('- Session restored.')
    })

    it('writes them above the turn that followed', () => {
      const document = documentOf({
        items: [
          { kind: 'restored', text: 'Session restored.' },
          ...turnOf([{ kind: 'user', text: 'add milk' }]),
        ],
      })

      expect(
        lineOrderIn(document, [
          '- Session restored.',
          '## Conversation turn 1',
          'Utterance: add milk',
        ]),
      ).toBe(true)
    })

    it('opens no such block when the session starts on an utterance', () => {
      const document = documentOf({ entries: [{ kind: 'user', text: 'add milk' }] })

      expect(document).not.toContain('## Before the first turn')
    })
  })

  describe('a session with no turn steps', () => {
    it('renders the metadata and the utterance alone', () => {
      const document = documentOf({ entries: [{ kind: 'user', text: 'hello' }] })

      expect(document).toContain('## Session metadata')
      expect(document).toContain('Utterance: hello')
      expect(document).not.toContain('### Turn step')
    })
  })

  describe('the earlier turns a turn was sent', () => {
    const cutDocument = () => {
      const session = twoSteps()
      const earlier = [ChatMessage.user('what was hard'), ChatMessage.model('the swim')]
      const carrying = (step: RecordedTurnStep) =>
        new RecordedTurnStep(
          step.position,
          step.ranges,
          new RecordedRequest(step.request.parts, null, earlier),
        )
      return documentOf({ ...session, steps: session.steps.map(carrying) })
    }

    it('writes them under the utterance, above the first step', () => {
      expect(
        lineOrderIn(cutDocument(), [
          'Utterance: find it',
          '### Earlier turns as sent',
          '- user: what was hard',
          '### Turn step 1',
        ]),
      ).toBe(true)
    })

    it('writes them once, however many steps the turn spent', () => {
      expect(cutDocument().split('### Earlier turns as sent').length - 1).toBe(1)
    })
  })
})
