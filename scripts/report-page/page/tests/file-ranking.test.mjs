import { describe, expect, it } from 'vitest'
import { CATEGORIES } from '../../categories.mjs'
import { FileRanking } from '../file-ranking.mjs'
import { aFileEntry } from './page-fixtures.mjs'

const category = (id) => CATEGORIES.find((entry) => entry.id === id)
const COMPLEXITY = category('complexity')
const ESLINT = category('eslint')
const CHANGES = category('changes')
const aFinding = (fields) => ({ line: 1, title: 'run', message: 'm', group: 'g', ...fields })
const pathsOf = (ranked) => ranked.map((entry) => entry.file.path)
const figuresOf = (file, rankedCategory) =>
  FileRanking.rank([file], rankedCategory, 'week')[0].figures

describe('FileRanking', () => {
  describe('rank', () => {
    describe('orders files', () => {
      it('puts a red file before an ochre one with a higher figure', () => {
        const red = aFileEntry({ path: 'src/b.ts', cells: { eslint: { value: 5, band: 'high' } } })
        const ochre = aFileEntry({
          path: 'src/a.ts',
          cells: { eslint: { value: 9, band: 'moderate' } },
        })

        expect(pathsOf(FileRanking.rank([ochre, red], ESLINT, 'week'))).toEqual([
          'src/b.ts',
          'src/a.ts',
        ])
      })

      it('puts the higher figure first within a band', () => {
        const fewer = aFileEntry({
          path: 'src/a.ts',
          cells: { eslint: { value: 5, band: 'high' } },
        })
        const more = aFileEntry({ path: 'src/b.ts', cells: { eslint: { value: 7, band: 'high' } } })

        expect(pathsOf(FileRanking.rank([fewer, more], ESLINT, 'week'))).toEqual([
          'src/b.ts',
          'src/a.ts',
        ])
      })

      it('breaks a complexity tie on findings by highest CRAP', () => {
        const cells = { complexity: { value: 0, band: 'moderate' } }
        const lower = aFileEntry({ path: 'src/a.ts', cells, crap: { max: 11, label: null } })
        const higher = aFileEntry({ path: 'src/b.ts', cells, crap: { max: 14, label: null } })

        expect(pathsOf(FileRanking.rank([lower, higher], COMPLEXITY, 'week'))).toEqual([
          'src/b.ts',
          'src/a.ts',
        ])
      })

      it('breaks a remaining tie by path', () => {
        const cells = { eslint: { value: 2, band: 'moderate' } }
        const b = aFileEntry({ path: 'src/b.ts', cells })
        const a = aFileEntry({ path: 'src/a.ts', cells })

        expect(pathsOf(FileRanking.rank([b, a], ESLINT, 'week'))).toEqual(['src/a.ts', 'src/b.ts'])
      })
    })

    describe('chooses which files to list', () => {
      it('leaves out a grey file with no findings', () => {
        const grey = aFileEntry({ path: 'src/a.ts' })

        expect(FileRanking.rank([grey], ESLINT, 'week')).toEqual([])
      })

      it('keeps a grey file with a finding', () => {
        const grey = aFileEntry({
          path: 'src/a.ts',
          cells: { eslint: { value: 1, band: 'none' } },
          findings: { eslint: [aFinding()] },
        })

        expect(pathsOf(FileRanking.rank([grey], ESLINT, 'week'))).toEqual(['src/a.ts'])
      })

      it('keeps a grey file with commits for Changes', () => {
        const grey = aFileEntry({
          path: 'src/a.ts',
          cells: { changes: { week: { value: 1, band: 'none' } } },
        })

        expect(pathsOf(FileRanking.rank([grey], CHANGES, 'week'))).toEqual(['src/a.ts'])
      })
    })

    describe('gives complexity figures', () => {
      it('tints highest CRAP when CRAP alone gives the file its band', () => {
        const file = aFileEntry({
          path: 'src/a.ts',
          cells: { complexity: { value: 0, band: 'moderate' } },
          crap: { max: 12.7, label: null },
        })

        expect(figuresOf(file, COMPLEXITY)).toEqual([
          { text: '0 findings', band: 'none' },
          { text: 'highest CRAP 12.7', band: 'moderate' },
        ])
      })

      it('leaves highest CRAP plain and tints the count when a finding set the band', () => {
        const file = aFileEntry({
          path: 'src/a.ts',
          cells: { complexity: { value: 1, band: 'high' } },
          crap: { max: 12.7, label: null },
        })

        expect(figuresOf(file, COMPLEXITY)).toEqual([
          { text: '1 finding', band: 'high' },
          { text: 'highest CRAP 12.7', band: 'none' },
        ])
      })

      it('leaves out highest CRAP for a file with no CRAP', () => {
        const file = aFileEntry({
          path: 'src/a.ts',
          cells: { complexity: { value: 2, band: 'high' } },
        })

        expect(figuresOf(file, COMPLEXITY)).toEqual([{ text: '2 findings', band: 'high' }])
      })
    })

    describe("gives another category's figure", () => {
      it('tints the count in the file band', () => {
        const file = aFileEntry({
          path: 'src/a.ts',
          cells: { eslint: { value: 3, band: 'moderate' } },
        })

        expect(figuresOf(file, ESLINT)).toEqual([{ text: '3 findings', band: 'moderate' }])
      })

      it('names the commits in the window for Changes', () => {
        const file = aFileEntry({
          path: 'src/a.ts',
          cells: { changes: { week: { value: 4, band: 'moderate' } } },
        })

        expect(figuresOf(file, CHANGES)).toEqual([
          { text: '4 commits in the window', band: 'moderate' },
        ])
      })

      it("names fallow's score for Hotspots", () => {
        const file = aFileEntry({
          path: 'src/a.ts',
          cells: { hotspots: { week: { value: 41, band: 'high' } } },
        })

        expect(figuresOf(file, category('hotspots'))).toEqual([{ text: 'score 41', band: 'high' }])
      })
    })
  })
})
