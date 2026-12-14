import { describe, expect, it } from 'vitest'
import { TranscriptEarlierTurns } from '../transcript-earlier-turns'
import { RecordedTurnStep } from '../../../models/record/recorded-turn-step'
import { StepRange } from '../../../models/record/step-range'
import { ChatMessage } from '../../../../../model/providers/models/chat-message'
import { ToolCall } from '../../../../../model/providers/models/tool-call'
import { aPart } from '../../../../../testUtils/transcript-documents'

const aStepSent = (earlierTurnsSent: ChatMessage[] | null) =>
  new RecordedTurnStep(
    1,
    0,
    aPart(),
    new StepRange(0, 0),
    new StepRange(0, -1),
    null,
    null,
    null,
    earlierTurnsSent,
  )

describe('TranscriptEarlierTurns', () => {
  describe('build', () => {
    it('writes nothing for a first turn with nothing cut', () => {
      expect(TranscriptEarlierTurns.build(0, aStepSent(null))).toEqual([])
    })

    it('writes one line for a later turn with nothing cut', () => {
      expect(TranscriptEarlierTurns.build(1, aStepSent(null))).toEqual([
        'Earlier turns: sent as stored',
        '',
      ])
    })

    it('writes nothing for a turn that spent no step', () => {
      expect(TranscriptEarlierTurns.build(1, undefined)).toEqual([])
    })

    it('writes each message as sent where the earlier turns were cut', () => {
      const sent = [
        ChatMessage.user('what was hard'),
        ChatMessage.modelToolCalls(
          [new ToolCall('c1', 'grep_notes', { pattern: 'swim' })],
          'looking',
        ),
        ChatMessage.toolCallResult('c1', 'found'),
        ChatMessage.model('the swim'),
      ]

      expect(TranscriptEarlierTurns.build(1, aStepSent(sent))).toEqual([
        '### Earlier turns as sent',
        '',
        '- user: what was hard',
        '- model: looking',
        '- tool call grep_notes',
        '',
        '  ```json',
        '  {',
        '    "pattern": "swim"',
        '  }',
        '  ```',
        '',
        '- tool result',
        '',
        '  ```text',
        '  found',
        '  ```',
        '',
        '- model: the swim',
        '',
      ])
    })
  })
})
