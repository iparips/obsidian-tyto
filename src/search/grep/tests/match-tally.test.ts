import { describe, expect, it } from 'vitest'
import { MatchTally } from '../match-tally'

describe('MatchTally', () => {
  describe('describe', () => {
    it('says 1 match when one matched and none sit outside', () => {
      expect(new MatchTally(1).describe()).toBe('1 match')
    })

    it('says the count in matches when several matched and none sit outside', () => {
      expect(new MatchTally(2).describe()).toBe('2 matches')
    })

    it('appends how many sit outside the excerpt', () => {
      expect(new MatchTally(3, 2).describe()).toBe('3 matches, 2 outside the excerpt')
    })
  })
})
