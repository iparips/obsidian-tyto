import { describe, expect, it, vi } from 'vitest'
import { CATEGORIES } from '../../categories.mjs'
import { DetailsPane } from '../details-pane.mjs'
import { FileRanking } from '../file-ranking.mjs'
import { FolderTree } from '../folder-tree.mjs'
import { aFileEntry } from './page-fixtures.mjs'

const category = (id) => CATEGORIES.find((entry) => entry.id === id)
const COMPLEXITY = category('complexity')
const view = {
  data: { inputs: {}, categories: CATEGORIES },
  state: { window: 'week' },
  stateRepository: { select: vi.fn() },
}
const describeElement = (element) => ({
  tag: element.tagName.toLowerCase(),
  class: element.getAttribute('class'),
  text: element.textContent,
})
const drawCategory = (files, rankedCategory = COMPLEXITY) => {
  const root = FolderTree.build(files, 'all', 'src')
  return DetailsPane.createCategory(rankedCategory, root, FolderTree.listFiles(root), view)
}
const drawEntry = (file, rankedCategory) =>
  DetailsPane.createFileEntry(
    FileRanking.rank([file], rankedCategory, 'week')[0],
    rankedCategory,
    view,
  )

describe('DetailsPane', () => {
  describe('createCategory', () => {
    describe('a folder holding a red and an ochre file', () => {
      const ochre = aFileEntry({
        path: 'src/a.ts',
        cells: { complexity: { value: 0, band: 'moderate' } },
        crap: { max: 12, label: null },
      })
      const red = aFileEntry({
        path: 'src/b.ts',
        cells: { complexity: { value: 1, band: 'high' } },
      })

      it('draws the heading in the red tint', () => {
        const [heading] = drawCategory([ochre, red])

        expect(describeElement(heading)).toEqual({
          tag: 'h2',
          class: 'tint high',
          text: 'Complexity and coverage: 1',
        })
      })

      it("draws the red file's entry first", () => {
        const [, firstEntry] = drawCategory([ochre, red])

        expect(firstEntry.querySelector('button').textContent).toBe('src/b.ts')
      })
    })

    it('draws the heading plain and notes Nothing found for a file with no band and no findings', () => {
      const grey = aFileEntry({ path: 'src/a.ts' })

      expect(drawCategory([grey]).map(describeElement)).toEqual([
        { tag: 'h2', class: 'tint none', text: 'Complexity and coverage: 0' },
        { tag: 'p', class: 'note', text: 'Nothing found.' },
      ])
    })

    describe('a file whose cell is not in scope', () => {
      const COMPLIANCE = category('compliance')
      const drawFile = (cell) => {
        const file = aFileEntry({ path: 'src/a.ts', cells: { compliance: cell } })
        return DetailsPane.createCategory(COMPLIANCE, file, [file], view).map(describeElement)
      }

      it("shows the cell's note when it has one", () => {
        const cell = { state: 'notInScope', note: 'Not judged: past the 30-file cap.' }

        expect(drawFile(cell)[1]).toEqual({
          tag: 'p',
          class: 'note',
          text: 'Not judged: past the 30-file cap.',
        })
      })

      it('shows the test-files sentence when it has none', () => {
        expect(drawFile({ state: 'notInScope' })[1]).toEqual({
          tag: 'p',
          class: 'note',
          text: 'Coding Guidelines Compliance does not cover test files: not in scope.',
        })
      })
    })
  })

  describe('a folder whose files are all not in scope', () => {
    const COMPLIANCE = category('compliance')
    const drawFolder = (...cells) => {
      const files = cells.map((cell, index) =>
        aFileEntry({ path: `src/${index}.ts`, cells: { compliance: cell } }),
      )
      return drawCategory(files, COMPLIANCE).map(describeElement)[1].text
    }

    it("shows the first file's note when every file has one", () => {
      const unchanged = { state: 'notInScope', note: 'Not judged: unchanged on this branch.' }

      expect(drawFolder(unchanged, unchanged)).toBe('Not judged: unchanged on this branch.')
    })

    it('shows the test-files sentence when a file has none', () => {
      const unchanged = { state: 'notInScope', note: 'Not judged: unchanged on this branch.' }

      expect(drawFolder(unchanged, { state: 'notInScope' })).toBe(
        'Coding Guidelines Compliance does not cover test files: not in scope.',
      )
    })
  })

  describe('createFileEntry', () => {
    it('draws an ochre heading with highest CRAP tinted and the count plain, for a CRAP-only file', () => {
      const file = aFileEntry({
        path: 'src/a.ts',
        cells: { complexity: { value: 0, band: 'moderate' } },
        crap: { max: 12.7, label: null },
      })

      const [heading, list] = drawEntry(file, COMPLEXITY)

      expect([
        describeElement(heading),
        [...heading.querySelectorAll('.figure')].map(describeElement),
        list.children.length,
      ]).toEqual([
        { tag: 'h3', class: 'tint moderate', text: 'src/a.ts 0 findings, highest CRAP 12.7' },
        [
          { tag: 'span', class: 'figure tint none', text: '0 findings' },
          { tag: 'span', class: 'figure tint moderate', text: 'highest CRAP 12.7' },
        ],
        0,
      ])
    })

    it('draws the heading and its figure, with no list, for a file with commits under Changes', () => {
      const file = aFileEntry({
        path: 'src/a.ts',
        cells: { changes: { week: { value: 4, band: 'moderate' } } },
      })

      expect(drawEntry(file, category('changes')).map(describeElement)).toEqual([
        { tag: 'h3', class: 'tint moderate', text: 'src/a.ts 4 commits in the window' },
      ])
    })
  })

  describe('createFindingItem', () => {
    it('draws the group in the tint of the band it sets', () => {
      const finding = { line: 3, title: 'run', message: 'too long', group: 'max-lines' }

      const item = DetailsPane.createFindingItem({ finding, band: 'moderate' })

      expect(describeElement(item.querySelector('.finding-group'))).toEqual({
        tag: 'span',
        class: 'finding-group tint moderate',
        text: 'max-lines',
      })
    })
  })
})
