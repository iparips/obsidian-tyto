import { describe, expect, it } from 'vitest'
import { ChangedFileSelection } from '../changed-file-selection.mjs'

const aChangedFile = (path, changedLines) => ({
  path,
  status: 'modified',
  diff: 'diff\n',
  changedLines,
})

describe('ChangedFileSelection', () => {
  describe('selectFiles', () => {
    const isTestFn = (path) => path.includes('.test.')

    it('judges 30 of 40 changed files and skips 10, naming the cap', () => {
      const files = Array.from({ length: 40 }, (_, index) =>
        aChangedFile(`src/f${String(index).padStart(2, '0')}.ts`, [1]),
      )

      const { judged, skipped } = ChangedFileSelection.selectFiles(files, 30, isTestFn)

      expect([judged.length, skipped.length, skipped[0]]).toEqual([
        30,
        10,
        { path: 'src/f30.ts', reason: 'past the 30-file cap' },
      ])
    })

    it('ranks a test file with more changed lines after a source file', () => {
      const files = [aChangedFile('src/a.test.ts', [1, 2, 3]), aChangedFile('src/b.ts', [1])]

      expect(
        ChangedFileSelection.selectFiles(files, 30, isTestFn).judged.map((file) => file.path),
      ).toEqual(['src/b.ts', 'src/a.test.ts'])
    })

    it('ranks the source file with more changed lines first', () => {
      const files = [aChangedFile('src/a.ts', [1]), aChangedFile('src/b.ts', [1, 2])]

      expect(
        ChangedFileSelection.selectFiles(files, 30, isTestFn).judged.map((file) => file.path),
      ).toEqual(['src/b.ts', 'src/a.ts'])
    })

    it('skips a file with no changed lines without counting it toward the cap', () => {
      const files = [aChangedFile('src/a.ts', []), aChangedFile('src/b.ts', [1])]

      expect(ChangedFileSelection.selectFiles(files, 1, isTestFn)).toEqual({
        judged: [aChangedFile('src/b.ts', [1])],
        skipped: [{ path: 'src/a.ts', reason: 'no changed lines' }],
      })
    })
  })
})
