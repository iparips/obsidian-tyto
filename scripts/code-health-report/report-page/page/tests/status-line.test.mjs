import { describe, expect, it } from 'vitest'
import { StatusLine } from '../status-line.mjs'

describe('StatusLine', () => {
  describe('create', () => {
    const data = (fields) => ({
      generatedOn: '2026-12-15',
      inputs: {},
      changeSet: null,
      ...fields,
    })

    it('reads the base revision, short merge base and file count with a change set', () => {
      const changeSet = { baseRevision: 'origin/main', mergeBase: '1a2b3c4d5e6f', fileCount: 4 }

      expect(StatusLine.create(data({ changeSet })).textContent).toBe(
        'Generated 2026-12-15 · Against origin/main at 1a2b3c4, 4 files',
      )
    })

    it('reads only the date without a change set', () => {
      expect(StatusLine.create(data()).textContent).toBe('Generated 2026-12-15')
    })
  })
})
