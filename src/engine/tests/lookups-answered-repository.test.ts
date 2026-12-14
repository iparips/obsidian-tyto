import { beforeEach, describe, expect, it } from 'vitest'
import { LookupsAnsweredRepository } from '../turn/repositories/lookups-answered-repository'
import { aToolCall } from '../../testUtils/builders'

describe('LookupsAnsweredRepository', () => {
  let lookups: LookupsAnsweredRepository

  const aGrep = (args: Record<string, unknown> = {}) =>
    aToolCall('grep_notes', { pattern: 'highlight', path_pattern: '**/Week-48/**', ...args })

  beforeEach(() => {
    lookups = new LookupsAnsweredRepository()
    lookups.recordAnswered(aGrep({ applicable_skills: ['journal'] }))
  })

  describe('when a lookup has been answered', () => {
    it('reports the same call as answered', () => {
      expect(lookups.hasAnswered(aGrep({ applicable_skills: ['journal'] }))).toBe(true)
    })

    it('reports a call naming other skills as answered, since it asks the vault the same thing', () => {
      expect(lookups.hasAnswered(aGrep({ applicable_skills: [] }))).toBe(true)
    })

    it('reports a call with other arguments as unanswered', () => {
      expect(lookups.hasAnswered(aGrep({ pattern: 'grateful' }))).toBe(false)
    })
  })

  describe('when the lookups are cleared', () => {
    it('reports the call as unanswered', () => {
      lookups.clear()

      expect(lookups.hasAnswered(aGrep({ applicable_skills: ['journal'] }))).toBe(false)
    })
  })
})
