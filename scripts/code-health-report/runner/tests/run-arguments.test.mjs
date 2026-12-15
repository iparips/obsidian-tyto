import { describe, expect, it } from 'vitest'
import { RunArguments } from '../run-arguments.mjs'

describe('RunArguments', () => {
  describe('parse', () => {
    it('returns doctor false, no base revision and no problems for no arguments', () => {
      expect(RunArguments.parse([])).toEqual({ doctor: false, baseRevision: null, problems: [] })
    })

    it('returns the revision after --base', () => {
      expect(RunArguments.parse(['--base', 'origin/main'])).toEqual({
        doctor: false,
        baseRevision: 'origin/main',
        problems: [],
      })
    })

    it('returns both for --base=origin/main with --doctor', () => {
      expect(RunArguments.parse(['--base=origin/main', '--doctor'])).toEqual({
        doctor: true,
        baseRevision: 'origin/main',
        problems: [],
      })
    })

    it('returns a problem naming the missing revision when --base is the last argument', () => {
      expect(RunArguments.parse(['--base']).problems).toEqual([
        '--base needs a revision, such as --base origin/main',
      ])
    })

    it('reads a dashed argument after --base as the next argument, not a revision', () => {
      expect(RunArguments.parse(['--base', '--doctor'])).toEqual({
        doctor: true,
        baseRevision: null,
        problems: ['--base needs a revision, such as --base origin/main'],
      })
    })

    it('returns a problem when --base is given twice', () => {
      expect(RunArguments.parse(['--base', 'a', '--base=b'])).toEqual({
        doctor: false,
        baseRevision: 'a',
        problems: ['--base is given twice'],
      })
    })

    it('returns the unknown-argument problem naming both arguments for --verbose', () => {
      expect(RunArguments.parse(['--verbose']).problems).toEqual([
        'unknown argument --verbose; the arguments are --doctor and --base <revision>',
      ])
    })
  })
})
