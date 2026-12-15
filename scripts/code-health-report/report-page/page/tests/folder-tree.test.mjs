import { describe, expect, it } from 'vitest'
import { FolderTree } from '../folder-tree.mjs'
import { aFileEntry } from './page-fixtures.mjs'

const SUM = { id: 'eslint', windowed: false, folder: 'sum' }
const HIGHEST = { id: 'hotspots', windowed: true, folder: 'highest' }

describe('FolderTree', () => {
  describe('build', () => {
    it('nests src/alpha/beta/one.ts under src, alpha and beta', () => {
      const one = aFileEntry({ path: 'src/alpha/beta/one.ts', lines: 4 })

      expect(FolderTree.build([one], 'source', 'src')).toEqual({
        path: 'src',
        name: 'src',
        size: 4,
        files: [],
        folders: [
          {
            path: 'src/alpha',
            name: 'alpha',
            size: 4,
            files: [],
            folders: [{ path: 'src/alpha/beta', name: 'beta', size: 4, files: [one], folders: [] }],
          },
        ],
      })
    })

    it('roots the tree at lib, holding lib/alpha/one.ts under alpha, for a source root of lib', () => {
      const one = aFileEntry({ path: 'lib/alpha/one.ts', lines: 4 })

      expect(FolderTree.build([one], 'source', 'lib')).toEqual({
        path: 'lib',
        name: 'lib',
        size: 4,
        files: [],
        folders: [{ path: 'lib/alpha', name: 'alpha', size: 4, files: [one], folders: [] }],
      })
    })

    it('leaves out test files, and a folder left empty, in the source scope', () => {
      const one = aFileEntry({ path: 'src/one.ts', lines: 4 })
      const test = aFileEntry({ path: 'src/tests/one.test.ts', isTest: true })

      expect(FolderTree.build([one, test], 'source', 'src')).toEqual({
        path: 'src',
        name: 'src',
        size: 4,
        files: [one],
        folders: [],
      })
    })

    it('keeps only test files in the test scope', () => {
      const one = aFileEntry({ path: 'src/one.ts', lines: 4 })
      const test = aFileEntry({ path: 'src/one.test.ts', lines: 3, isTest: true })

      expect(FolderTree.build([one, test], 'test', 'src')).toEqual({
        path: 'src',
        name: 'src',
        size: 3,
        files: [test],
        folders: [],
      })
    })

    it('keeps every file in the all scope', () => {
      const one = aFileEntry({ path: 'src/one.ts', lines: 4 })
      const test = aFileEntry({ path: 'src/one.test.ts', lines: 3, isTest: true })

      expect(FolderTree.build([one, test], 'all', 'src').files).toEqual([one, test])
    })

    it('sums every file beneath a folder into its size', () => {
      const files = [
        aFileEntry({ path: 'src/a/one.ts', lines: 4 }),
        aFileEntry({ path: 'src/a/b/two.ts', lines: 6 }),
      ]

      expect(FolderTree.build(files, 'source', 'src').folders[0].size).toBe(10)
    })
  })

  describe('getCell', () => {
    const folderOf = (...cells) =>
      FolderTree.build(
        cells.map((cell, index) =>
          aFileEntry({
            path: `src/f${index}.ts`,
            cells: { eslint: cell, hotspots: { week: cell } },
          }),
        ),
        'all',
        'src',
      )

    it('returns a file its own cell for the chosen window', () => {
      const file = aFileEntry({
        path: 'src/a.ts',
        cells: {
          hotspots: { week: { value: 41, band: 'high' }, month: { value: 0, band: 'none' } },
        },
      })

      expect(FolderTree.getCell(file, HIGHEST, 'week')).toEqual({ value: 41, band: 'high' })
    })

    it('adds its files values for a sum category', () => {
      const folder = folderOf({ value: 2, band: 'moderate' }, { value: 5, band: 'high' })

      expect(FolderTree.getCell(folder, SUM, 'week')).toEqual({ value: 7, band: 'none' })
    })

    it('takes the largest for a highest category', () => {
      const folder = folderOf({ value: 30, band: 'moderate' }, { value: 12, band: 'none' })

      expect(FolderTree.getCell(folder, HIGHEST, 'week')).toEqual({ value: 30, band: 'none' })
    })

    it('makes the folder not run when a cell beneath is not run', () => {
      const folder = folderOf({ value: 2, band: 'moderate' }, { state: 'notRun' })

      expect(FolderTree.getCell(folder, SUM, 'week')).toEqual({ state: 'notRun' })
    })

    it('makes a folder whose cells are all not in scope not in scope', () => {
      const folder = folderOf({ state: 'notInScope' })

      expect(FolderTree.getCell(folder, SUM, 'week')).toEqual({ state: 'notInScope' })
    })

    it('skips not-in-scope cells beside counted ones', () => {
      const folder = folderOf({ value: 2, band: 'moderate' }, { state: 'notInScope' })

      expect(FolderTree.getCell(folder, SUM, 'week')).toEqual({ value: 2, band: 'none' })
    })
  })

  describe('listFolders', () => {
    it('lists the folder and every folder beneath it', () => {
      const root = FolderTree.build(
        [aFileEntry({ path: 'src/a/b/one.ts' }), aFileEntry({ path: 'src/c/two.ts' })],
        'source',
        'src',
      )

      expect(FolderTree.listFolders(root).map((folder) => folder.path)).toEqual([
        'src',
        'src/a',
        'src/a/b',
        'src/c',
      ])
    })
  })

  describe('find', () => {
    const one = aFileEntry({ path: 'src/a/b/one.ts' })
    const root = FolderTree.build([one], 'source', 'src')

    it('finds a folder and a file by path', () => {
      expect([
        FolderTree.find(root, 'src/a/b').path,
        FolderTree.find(root, 'src/a/b/one.ts'),
      ]).toEqual(['src/a/b', one])
    })

    it('returns null for a path not in the tree', () => {
      expect(FolderTree.find(root, 'src/a/c.ts')).toBeNull()
    })
  })
})
