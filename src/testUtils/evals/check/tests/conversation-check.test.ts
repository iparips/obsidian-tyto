import { describe, expect, it } from 'vitest'
import { ConversationCheck } from '../conversation-check'
import { CheckedAssertion } from '../checked-assertion'
import { aRunRecord } from '../../run-record-builder'
import { TurnEndingKind } from '../../../../engine/turn/ending/turn-ending-kind'
import { TurnResult } from '../../../../engine/turn/ending/turn-result'
import { Outcomes } from '../../../../shared/models/outcome'

const WALK = 'Week-46/11-14-Sat.md'
const answering = (text: string, sources: string[]) => aRunRecord({ answers: [{ text, sources }] })

describe('ConversationCheck', () => {
  it('breaks ending naming both kinds', () => {
    const record = aRunRecord({
      result: TurnResult.of(TurnEndingKind.Exhausted, Outcomes.failure('chat', 'out of steps')),
    })

    expect(
      ConversationCheck.check({ ending: TurnEndingKind.Replied, answer: null }, record),
    ).toEqual([CheckedAssertion.broken('conversation', 'ending', 'replied', 'exhausted')])
  })

  describe('answer', () => {
    it('breaks when no answer reached the panel', () => {
      expect(
        ConversationCheck.check(
          { ending: null, answer: { contains: ['x'], sources: [] } },
          aRunRecord(),
        ),
      ).toEqual([
        CheckedAssertion.broken(
          'conversation',
          'answer',
          'answer_from_search called',
          'no answer_from_search call',
        ),
      ])
    })

    it('holds each contains entry without regard to case', () => {
      const [contains] = ConversationCheck.check(
        { ending: null, answer: { contains: ['saltmarsh point'], sources: [] } },
        answering('You walked the Saltmarsh Point loop.', [WALK]),
      )

      expect(contains.held).toBe(true)
    })

    it('breaks a source missing from the published sources', () => {
      expect(
        ConversationCheck.check(
          { ending: null, answer: { contains: [], sources: [WALK] } },
          answering('x', ['other.md']),
        ),
      ).toEqual([CheckedAssertion.broken('conversation', 'answer.sources', WALK, 'other.md')])
    })
  })

  it('passes any run for a null section', () => {
    expect(ConversationCheck.check(null, aRunRecord())).toEqual([])
  })
})
