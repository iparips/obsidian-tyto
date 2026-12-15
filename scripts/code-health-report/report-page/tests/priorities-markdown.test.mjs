import { describe, expect, it } from 'vitest'
import { FindingWeights } from '../finding-weights.mjs'
import { PrioritiesMarkdown } from '../priorities-markdown.mjs'

const ran = { ran: true }
const allRan = {
  'fallow-health': ran,
  'fallow-dupes': ran,
  'fallow-dead-code': ran,
  'fallow-security': ran,
  coverage: ran,
  eslint: ran,
}
const aFile = (findings) => ({
  path: 'src/a.ts',
  isTest: false,
  lines: 40,
  coverage: { lines: { covered: 9, total: 10, pct: 90 } },
  crap: null,
  cells: { changes: { quarter: { value: 0, band: 'none' } } },
  findings,
})
const render = (files, inputs = allRan) =>
  PrioritiesMarkdown.render({ generatedOn: '2026-12-14', inputs, files })

describe('PrioritiesMarkdown', () => {
  describe('render', () => {
    it('renders the generated line naming code-health-report', () => {
      expect(render([])).toContain('Generated 2026-12-14 by code-health-report.')
    })

    describe('describeChangeSet', () => {
      it('writes the line naming the base revision, short merge base and file count', () => {
        const changeSet = { baseRevision: 'origin/main', mergeBase: '1a2b3c4d5e6f', fileCount: 4 }

        expect(PrioritiesMarkdown.describeChangeSet({ changeSet })).toEqual([
          'Against origin/main at 1a2b3c4: 4 files changed. Only those files are listed.',
          '',
        ])
      })

      it('writes no line without a change set', () => {
        expect(PrioritiesMarkdown.describeChangeSet({ changeSet: null })).toEqual([])
      })
    })

    it('renders no line about describe callbacks', () => {
      expect(render([])).not.toContain('describe callbacks')
    })

    it('renders the score line with each configured rule weight', () => {
      const markdown = PrioritiesMarkdown.render(
        { generatedOn: '2026-12-14', inputs: allRan, files: [] },
        new FindingWeights({ 'no-restricted-syntax': 3 }),
      )

      expect(markdown).toContain(
        '- Score: the sum of finding weights (security 100, complexity 50, duplication 20, coverage 30, eslint 10, unused 5, untested function 5, ESLint rule no-restricted-syntax 3), times',
      )
    })

    it('names an input that did not run', () => {
      const markdown = render([], { ...allRan, eslint: { ran: false } })

      expect(markdown).toContain('Did not run, so missing from the ranking: eslint (eslint).')
    })

    it('writes one line for a message repeated on several lines', () => {
      const finding = (line) => ({
        line,
        title: 'max-params',
        message: 'Too many.',
        group: 'max-params',
      })

      const markdown = render([aFile({ eslint: [finding(3), finding(8)] })])

      expect(markdown).toContain('- eslint, lines 3, 8: max-params. Too many.')
    })

    it('places a file in the priority its score reaches, and marks an empty one', () => {
      const finding = { line: 3, title: 'low', message: 'Risky.', group: 'low' }

      const markdown = render([aFile({ security: [finding] })])

      expect(markdown).toContain(
        '## Source Code, Priority 1: fix first (score 100 or more)\n\n### 1. src/a.ts',
      )
      expect(markdown).toContain('## Source Code, Priority 2: fix next (score 30 to 99)\n\nNone.')
    })

    it('ranks test files in a part of their own, numbered with a T', () => {
      const finding = { line: 3, title: 'max-lines', message: 'Long.', group: 'max-lines' }
      const test = {
        ...aFile({ complexity: [finding] }),
        path: 'src/tests/a.test.ts',
        isTest: true,
      }

      const markdown = render([test])

      expect(markdown).toContain(
        '## Test Code, Priority 2: fix next (score 30 to 99)\n\n### T1. src/tests/a.test.ts',
      )
    })

    it('heads each ranked file with its score and facts', () => {
      const finding = { line: 3, title: 'max-lines', message: 'Long.', group: 'max-lines' }

      const markdown = render([aFile({ eslint: [finding] })])

      expect(markdown).toContain(
        '### 1. src/a.ts\n\nScore 10. 40 lines, 90% of lines covered, 0 commits in the last quarter.',
      )
    })
  })

  describe('describeCompliance', () => {
    const judge = { model: 'claude-opus-5-5', rubricHash: '3fa2c1d09b7e', skipped: [] }
    const judgeRan = { ran: true, step: 'judge', outcome: 'ran', note: '' }
    const describeWith = (fields) =>
      PrioritiesMarkdown.describeCompliance({
        inputs: { judge: judgeRan },
        judge,
        files: [],
        ...fields,
      })
    const opening =
      'Judged by claude-opus-5-5 against rubric 3fa2c1d09b7e, on the lines this branch changed. Unscored, so the ranking above does not count them. A model judged each one: read it against the code before acting.'
    const finding = (line, group, message) => ({ line, group, message, title: 'confidence high' })

    it('writes the heading, the model and hash, and each file with its findings by line', () => {
      const files = [
        aFile({
          compliance: [finding(20, 'Comments', 'b.'), finding(12, 'Naming: Methods', 'a.')],
        }),
      ]

      expect(describeWith({ files })).toEqual([
        '## Coding Guidelines Compliance',
        '',
        opening,
        '',
        '### src/a.ts',
        '',
        '- line 12: Naming: Methods. a. (confidence high)',
        '- line 20: Comments. b. (confidence high)',
        '',
      ])
    })

    it('lists the skipped files with their reason', () => {
      const skipped = [{ path: 'src/z.ts', reason: 'past the 30-file cap' }]

      expect(describeWith({ judge: { ...judge, skipped } }).slice(-2)).toEqual([
        'Not judged: src/z.ts, past the 30-file cap.',
        '',
      ])
    })

    it('writes No findings. when the judge found nothing', () => {
      expect(describeWith({ files: [aFile({ compliance: [] })] })).toEqual([
        '## Coding Guidelines Compliance',
        '',
        opening,
        '',
        'No findings.',
        '',
      ])
    })

    it('writes that the judge did not run, with its note, when it failed', () => {
      const failed = {
        ran: false,
        step: 'judge',
        outcome: 'failed',
        note: 'could not judge 1 of 2 files',
      }

      expect(describeWith({ inputs: { judge: failed }, judge: null })).toEqual([
        '## Coding Guidelines Compliance',
        '',
        'The judge did not run: could not judge 1 of 2 files.',
        '',
      ])
    })

    it('writes no section when the judge was off', () => {
      const off = { ran: false, step: 'judge', outcome: 'off', note: 'runs only with --base' }

      expect(describeWith({ inputs: { judge: off }, judge: null })).toEqual([])
    })

    it('writes no section when the judge status is missing', () => {
      expect(describeWith({ inputs: {}, judge: null })).toEqual([])
    })
  })
})
