import { describe, expect, it } from 'vitest'
import { ComplianceMarkdown } from '../compliance-markdown.mjs'

const aFile = (findings) => ({ path: 'src/a.ts', findings })

describe('ComplianceMarkdown', () => {
  describe('describe', () => {
    const judge = { model: 'claude-opus-5-5', rubricHash: '3fa2c1d09b7e', skipped: [] }
    const judgeRan = { ran: true, step: 'judge', outcome: 'ran', note: '' }
    const describeWith = (fields) =>
      ComplianceMarkdown.describe({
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
