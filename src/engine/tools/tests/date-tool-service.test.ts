import { describe, expect, it } from 'vitest'
import { DateToolService } from '../date-tool-service'

describe('DateToolService', () => {
  describe('today', () => {
    it('answers the day its clock gives', () => {
      const service = new DateToolService(() => new Date(2026, 10, 19, 9))

      expect(service.today().describe()).toBe('2026-11-19 (Thursday)')
    })

    it('reads the clock on each call, so a turn past midnight sees the new day', () => {
      const instants = [new Date(2026, 10, 19, 23, 59), new Date(2026, 10, 20, 0, 1)]
      const service = new DateToolService(() => instants.shift() as Date)

      service.today()

      expect(service.today().describe()).toBe('2026-11-20 (Friday)')
    })
  })
})
