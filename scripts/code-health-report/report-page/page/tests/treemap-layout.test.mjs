import { describe, expect, it } from 'vitest'
import { FolderTree } from '../folder-tree.mjs'
import { TreemapLayout } from '../treemap-layout.mjs'
import { aFileEntry } from './page-fixtures.mjs'

// A folder rect whose inner rect, less the 16px header and 2px padding, is 100 by 100 at (2, 16).
const RECT = { x: 0, y: 0, width: 104, height: 118 }
const INNER = { x: 2, y: 16, width: 100, height: 100 }

const treeOf = (...lines) =>
  FolderTree.build(
    lines.map((count, index) => aFileEntry({ path: `src/f${index}.ts`, lines: count })),
    'source',
    'src',
  )
const filesOf = (boxes) => boxes.filter((box) => !box.isFolder)
const isInside = (box, rect) =>
  box.x >= rect.x - 1e-9 &&
  box.y >= rect.y - 1e-9 &&
  box.x + box.width <= rect.x + rect.width + 1e-9 &&
  box.y + box.height <= rect.y + rect.height + 1e-9
const overlaps = (a, b) =>
  a.x + a.width > b.x + 1e-9 &&
  b.x + b.width > a.x + 1e-9 &&
  a.y + a.height > b.y + 1e-9 &&
  b.y + b.height > a.y + 1e-9

describe('TreemapLayout', () => {
  describe('layOut', () => {
    it("fills the folder's inner rect with a folder of one file", () => {
      expect(TreemapLayout.layOut(treeOf(7), RECT)).toEqual([
        { path: 'src', isFolder: true, ...RECT },
        { path: 'src/f0.ts', isFolder: false, ...INNER },
      ])
    })

    it('sizes file areas in proportion to their lines', () => {
      const areas = filesOf(TreemapLayout.layOut(treeOf(30, 10), RECT)).map(
        (box) => box.width * box.height,
      )

      expect(areas).toEqual([7500, 2500])
    })

    it("places no box outside its parent's inner rect", () => {
      const files = [
        aFileEntry({ path: 'src/a/one.ts', lines: 40 }),
        aFileEntry({ path: 'src/a/two.ts', lines: 15 }),
        aFileEntry({ path: 'src/three.ts', lines: 20 }),
      ]
      const boxes = TreemapLayout.layOut(FolderTree.build(files, 'source', 'src'), RECT)
      const folderA = boxes.find((box) => box.path === 'src/a')
      const innerA = TreemapLayout.getInnerRect(folderA)

      expect([
        isInside(folderA, INNER),
        boxes.filter((box) => box.path.startsWith('src/a/')).every((box) => isInside(box, innerA)),
      ]).toEqual([true, true])
    })

    it('overlaps no two siblings', () => {
      const boxes = filesOf(TreemapLayout.layOut(treeOf(50, 20, 13, 9, 5, 2, 1), RECT))

      const pairs = boxes.flatMap((a, i) => boxes.slice(i + 1).map((b) => overlaps(a, b)))

      expect(pairs.some(Boolean)).toBe(false)
    })

    it('gives four squares for a square rect of four equal files', () => {
      const boxes = filesOf(TreemapLayout.layOut(treeOf(5, 5, 5, 5), RECT))

      expect(boxes.map(({ x, y, width, height }) => ({ x, y, width, height }))).toEqual([
        { x: 2, y: 16, width: 50, height: 50 },
        { x: 2, y: 66, width: 50, height: 50 },
        { x: 52, y: 16, width: 50, height: 50 },
        { x: 52, y: 66, width: 50, height: 50 },
      ])
    })

    it('lays out files with zero height, not negative, in a rect too small for the header', () => {
      const boxes = filesOf(
        TreemapLayout.layOut(treeOf(5, 5), { x: 0, y: 0, width: 50, height: 10 }),
      )

      expect(boxes.map((box) => box.height)).toEqual([0, 0])
    })
  })

  describe('inset', () => {
    it('shrinks a rect by the same amount on every side', () => {
      const rect = { x: 10, y: 20, width: 100, height: 50 }

      expect(TreemapLayout.inset(rect, 2)).toEqual({ x: 12, y: 22, width: 96, height: 46 })
    })
  })
})
