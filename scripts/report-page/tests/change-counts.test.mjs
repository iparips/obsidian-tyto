import { describe, expect, it } from 'vitest'
import { ChangeCounts } from '../change-counts.mjs'

describe('ChangeCounts', () => {
  describe('parse', () => {
    it('counts each path once per commit it appears in', () => {
      const log = 'src/a.ts\nsrc/b.ts\n\nsrc/a.ts\n'

      expect(ChangeCounts.parse(log)).toEqual(
        new Map([
          ['src/a.ts', 2],
          ['src/b.ts', 1],
        ]),
      )
    })

    it('ignores the blank lines between commits', () => {
      expect(ChangeCounts.parse('\n\nsrc/a.ts\n\n\n')).toEqual(new Map([['src/a.ts', 1]]))
    })

    it('keeps a path with spaces whole', () => {
      expect(ChangeCounts.parse('src/a folder/b c.ts\n')).toEqual(
        new Map([['src/a folder/b c.ts', 1]]),
      )
    })

    it('returns an empty map for an empty log', () => {
      expect(ChangeCounts.parse('')).toEqual(new Map())
    })
  })
})
