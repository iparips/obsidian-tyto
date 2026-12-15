import { describe, expect, it } from 'vitest'
import { SessionStartingPoint } from '../session-starting-point'
import { aSnapshot } from '../../testUtils/session-snapshots'

describe('SessionStartingPoint', () => {
  describe('fresh', () => {
    it('holds no entries when the session is built rather than restored', () => {
      const start = SessionStartingPoint.fresh()

      expect(start.entries).toEqual([])
    })
  })

  describe('restoredFrom', () => {
    it('restores the stored entries into the panel, saying where the session came back', () => {
      const start = SessionStartingPoint.restoredFrom(aSnapshot())

      expect(start.entries).toEqual([
        { kind: 'user', text: 'add a heading' },
        { kind: 'restored', text: 'Session restored.' },
      ])
    })

    // A record with nothing in it comes back indistinguishable from a fresh
    // session, so the line would announce a restore the user cannot see.
    it('adds no restored line when the record holds no entries', () => {
      const start = SessionStartingPoint.restoredFrom(aSnapshot({ entries: [] }))

      expect(start.entries).toEqual([])
    })

    it('stamps the restored line when the record says it was written', () => {
      const stored = { ...aSnapshot(), writtenAt: new Date(2026, 8, 11, 14, 32).getTime() }

      const start = SessionStartingPoint.restoredFrom(stored)

      const line = start.entries.at(-1)
      expect(line?.kind).toBe('restored')
      expect(line && 'text' in line ? line.text : '').toContain(
        'Session restored from 2026-09-11 14:32 ',
      )
    })

    it('leaves the restored line unstamped when the record was written before the field existed', () => {
      const start = SessionStartingPoint.restoredFrom(aSnapshot())

      expect(start.entries.at(-1)).toEqual({ kind: 'restored', text: 'Session restored.' })
    })

    it('leaves the restored line unstamped when the stored time is not a number', () => {
      const stored = { ...aSnapshot(), writtenAt: 'quarter past' as unknown as number }

      const start = SessionStartingPoint.restoredFrom(stored)

      expect(start.entries.at(-1)).toEqual({ kind: 'restored', text: 'Session restored.' })
    })
  })
})
