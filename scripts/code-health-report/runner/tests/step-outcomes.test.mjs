import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { StepOutcomes } from '../step-outcomes.mjs'

describe('StepOutcomes', () => {
  describe('classify', () => {
    let folder

    beforeEach(() => {
      folder = mkdtempSync(join(tmpdir(), 'step-outcomes-'))
    })

    afterEach(() => {
      rmSync(folder, { recursive: true, force: true })
    })

    it('is ran for exit 0 with no output declared', () => {
      expect(StepOutcomes.classify({ tool: 'fallow' }, { code: 0 })).toEqual({
        outcome: 'ran',
        ran: true,
        code: 0,
      })
    })

    it('is ran with findings for exit 1 from eslint', () => {
      expect(StepOutcomes.classify({ tool: 'eslint' }, { code: 1 })).toEqual({
        outcome: 'ran with findings',
        ran: true,
        code: 1,
      })
    })

    it('is failed with exit 1 for exit 1 from vitest', () => {
      expect(StepOutcomes.classify({ tool: 'vitest' }, { code: 1 })).toEqual({
        outcome: 'failed',
        fatal: true,
        code: 1,
        note: 'exit 1',
      })
    })

    it('is ran for exit 0 with a declared output that exists', () => {
      const output = join(folder, 'coverage-final.json')
      writeFileSync(output, '{}')

      expect(StepOutcomes.classify({ tool: 'vitest', output }, { code: 0 })).toEqual({
        outcome: 'ran',
        ran: true,
        code: 0,
      })
    })

    it('is failed, noting wrote no and the path, for exit 0 with a declared output missing', () => {
      const output = join(folder, 'coverage-final.json')

      expect(StepOutcomes.classify({ tool: 'vitest', output }, { code: 0 })).toEqual({
        outcome: 'failed',
        fatal: true,
        code: 0,
        note: `wrote no ${output}`,
      })
    })
  })

  describe('switchedOff', () => {
    it('is off, not ran, not fatal, noting report.config.mjs', () => {
      expect(StepOutcomes.switchedOff()).toEqual({
        outcome: 'off',
        ran: false,
        fatal: false,
        note: 'switched off in report.config.mjs',
      })
    })

    it('carries the note it is given', () => {
      expect(StepOutcomes.switchedOff('runs only with --base').note).toBe('runs only with --base')
    })
  })

  describe('toolNotFound', () => {
    it("is failed and fatal, naming the step's missing dependency and the root", () => {
      expect(StepOutcomes.toolNotFound({ missing: 'eslint' }, '/repo')).toEqual({
        outcome: 'failed',
        ran: false,
        fatal: true,
        note: 'eslint is not installed in /repo',
      })
    })
  })
})
