import { describe, expect, it, vi } from 'vitest'
import { CaseRunner } from '../case-runner'
import { TurnDriver } from '../turn-driver'
import { RunRecord } from '../run-record'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'

describe('CaseRunner', () => {
  describe('runCase', () => {
    it('drives the case the number of times it states, one run after another', async () => {
      let running = 0
      const overlaps: number[] = []
      const drive = vi.fn(async (): Promise<RunRecord> => {
        running += 1
        overlaps.push(running)
        await Promise.resolve()
        running -= 1
        return aRunRecord()
      })

      await new CaseRunner({ drive } as unknown as TurnDriver).runCase(anEvalCase({ runs: 3 }))

      expect(overlaps).toEqual([1, 1, 1])
    })

    it('holds every outcome in order', async () => {
      const records = [aRunRecord(), aRunRecord({ unscriptedAsks: ['ask_user: which?'] })]
      const drive = vi.fn<() => Promise<RunRecord>>()
      records.forEach((record) => drive.mockResolvedValueOnce(record))

      const tally = await new CaseRunner({ drive } as unknown as TurnDriver).runCase(
        anEvalCase({ runs: 2 }),
      )

      expect(tally.outcomes.map((outcome) => outcome.constructor)).toEqual([RunPassed, RunFailed])
    })
  })
})
