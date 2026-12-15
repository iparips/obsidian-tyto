import { describe, expect, it } from 'vitest'
import { FindingWeights } from '../finding-weights.mjs'

const aFinding = (category, group) => ({ category, group, line: 1, title: group, message: 'm' })

describe('FindingWeights', () => {
  describe('getWeight', () => {
    const weights = new FindingWeights({
      '@typescript-eslint/naming-convention': 3,
      'max-lines': 15,
    })

    it('weighs an ESLint rule the config weighs as the config gives, lighter or heavier than 10', () => {
      expect([
        weights.getWeight(aFinding('eslint', '@typescript-eslint/naming-convention')),
        weights.getWeight(aFinding('eslint', 'max-lines')),
      ]).toEqual([3, 15])
    })

    it('weighs an ESLint rule the config does not name at 10', () => {
      expect(weights.getWeight(aFinding('eslint', 'max-params'))).toBe(10)
    })

    it('weighs an untested function at 5', () => {
      expect(weights.getWeight(aFinding('coverage', 'untested function'))).toBe(5)
    })

    it('weighs a security finding whose group shares a configured rule id at 100, since only ESLint findings read the config', () => {
      expect(weights.getWeight(aFinding('security', 'max-lines'))).toBe(100)
    })
  })

  describe('describe', () => {
    it('lists the six categories and untested function 5 when no rules are configured', () => {
      expect(new FindingWeights({}).describe()).toBe(
        'security 100, complexity 50, duplication 20, coverage 30, eslint 10, unused 5, untested function 5',
      )
    })

    it("appends each configured rule, in the config's order", () => {
      expect(new FindingWeights({ 'no-restricted-syntax': 3, 'max-lines': 15 }).describe()).toBe(
        'security 100, complexity 50, duplication 20, coverage 30, eslint 10, unused 5, untested function 5, ESLint rule no-restricted-syntax 3, ESLint rule max-lines 15',
      )
    })
  })
})
