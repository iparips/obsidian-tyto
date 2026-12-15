import { describe, expect, it } from 'vitest'
import { ElapsedTime } from '../elapsed-time'

const START = new Date('2026-12-05T00:23:25Z')

describe('ElapsedTime', () => {
  describe('describe', () => {
    it('names each unit the run took, largest first', () => {
      expect(ElapsedTime.describe(START, new Date('2026-12-05T01:25:00Z'))).toBe(
        '1 hour 1 minute 35 seconds',
      )
    })

    it('says under a second when no whole second passed', () => {
      expect(ElapsedTime.describe(START, new Date('2026-12-05T00:23:25.400Z'))).toBe(
        'under a second',
      )
    })
  })
})
