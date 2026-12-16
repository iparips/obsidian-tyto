import { describe, expect, it } from 'vitest'
import { CHOICE_LIMIT, PatternRepeat } from '../pattern-repeat'

describe('PatternRepeat', () => {
  describe('read', () => {
    const choicesOf = (quantifier: string) => PatternRepeat.read(quantifier, false).choices

    it('counts an unbounded star or plus as the limit', () => {
      expect([choicesOf('*'), choicesOf('+')]).toEqual([CHOICE_LIMIT, CHOICE_LIMIT])
    })

    it('counts an open count as the limit', () => {
      expect(choicesOf('{2,}')).toBe(CHOICE_LIMIT)
    })

    it('counts an optional atom as two choices', () => {
      expect(choicesOf('?')).toBe(2)
    })

    it('counts a fixed count as one choice, since the engine has none', () => {
      expect(choicesOf('{4}')).toBe(1)
    })

    it('counts a range as its maximum less its minimum, plus one', () => {
      expect([choicesOf('{0,20}'), choicesOf('{3,5}')]).toEqual([21, 3])
    })

    it('counts a lazy repeat as its greedy form', () => {
      expect([choicesOf('*?'), choicesOf('{0,20}?')]).toEqual([CHOICE_LIMIT, 21])
    })

    it('keeps whether the repeat follows a group', () => {
      expect(PatternRepeat.read('+', true)).toEqual(new PatternRepeat(true, CHOICE_LIMIT))
    })
  })
})
