import { describe, expect, it } from 'vitest'
import { Band } from '../band.mjs'

describe('Band', () => {
  describe('ofValue', () => {
    const category = { moderate: 3, high: 10 }

    it('is none below moderate', () => {
      expect(Band.ofValue(category, 2)).toBe('none')
    })

    it('is moderate at moderate', () => {
      expect(Band.ofValue(category, 3)).toBe('moderate')
    })

    it('is high at high', () => {
      expect(Band.ofValue(category, 10)).toBe('high')
    })
  })

  describe('ofComplexity', () => {
    it('is high for a finding with no crap score', () => {
      expect(Band.ofComplexity(1, null)).toBe('high')
    })

    it('is high for no finding and crapMax 30', () => {
      expect(Band.ofComplexity(0, 30)).toBe('high')
    })

    it('is moderate for no finding and crapMax 10', () => {
      expect(Band.ofComplexity(0, 10)).toBe('moderate')
    })

    it('is none for no finding and no crapMax', () => {
      expect(Band.ofComplexity(0, null)).toBe('none')
    })
  })

  describe('ofSecurity', () => {
    it('is moderate for one low finding', () => {
      expect(Band.ofSecurity(['low'])).toBe('moderate')
    })

    it('is high for a medium and a critical finding', () => {
      expect(Band.ofSecurity(['medium', 'critical'])).toBe('high')
    })

    it('is none for no findings', () => {
      expect(Band.ofSecurity([])).toBe('none')
    })
  })
})
