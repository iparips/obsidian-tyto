import { describe, expect, it } from 'vitest'
import { FolderTree } from '../folder-tree.mjs'
import { Toolbar } from '../toolbar.mjs'
import { aFileEntry } from './page-fixtures.mjs'

describe('Toolbar', () => {
  describe('createStatus', () => {
    const data = (fields) => ({ generatedOn: '2026-12-15', inputs: {}, changeSet: null, ...fields })

    it('reads the base revision, short merge base and file count with a change set', () => {
      const changeSet = { baseRevision: 'origin/main', mergeBase: '1a2b3c4d5e6f', fileCount: 4 }

      expect(Toolbar.createStatus(data({ changeSet })).textContent).toBe(
        'Generated 2026-12-15 · Against origin/main at 1a2b3c4, 4 files',
      )
    })

    it('reads as the library leaves it without one', () => {
      expect(Toolbar.createStatus(data()).textContent).toBe('Generated 2026-12-15')
    })
  })

  describe('findNearest', () => {
    const root = FolderTree.build([aFileEntry({ path: 'lib/alpha/one.ts' })], 'all', 'lib')

    it('returns a path in the tree', () => {
      expect(Toolbar.findNearest(root, 'lib/alpha/one.ts')).toBe('lib/alpha/one.ts')
    })

    it('returns its folder for a file asked for with folderOnly', () => {
      expect(Toolbar.findNearest(root, 'lib/alpha/one.ts', true)).toBe('lib/alpha')
    })

    it('climbs to lib for a path missing from a tree rooted at lib', () => {
      expect(Toolbar.findNearest(root, 'lib/beta/two.ts')).toBe('lib')
    })
  })
})
