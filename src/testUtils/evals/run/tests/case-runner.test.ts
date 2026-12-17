import { describe, expect, it, vi } from 'vitest'
import { CaseRunner } from '../case-runner'
import { TurnDriver } from '../turn-driver'
import { RunRecord } from '../run-record'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'
import { CaseReporter } from '../../results/case-reporter'

const aReporter = (): CaseReporter => ({
  reportRun: vi.fn(),
  reportCase: vi.fn(),
  reportSuite: vi.fn(),
  getResultsPath: () => null,
})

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

      await new CaseRunner({ drive } as unknown as TurnDriver, aReporter()).runCase(
        anEvalCase({ runs: 3 }),
      )

      expect(overlaps).toEqual([1, 1, 1])
    })

    it('reports each run as it ends, then the case', async () => {
      const reporter = aReporter()
      const order: string[] = []
      vi.mocked(reporter.reportRun).mockImplementation((_, runNumber) =>
        order.push(`run ${runNumber}`),
      )
      vi.mocked(reporter.reportCase).mockImplementation(() => order.push('case'))
      const drive = vi.fn((): Promise<RunRecord> => {
        order.push('drive')
        return Promise.resolve(aRunRecord())
      })

      await new CaseRunner({ drive } as unknown as TurnDriver, reporter).runCase(
        anEvalCase({ runs: 2 }),
      )

      expect(order).toEqual(['drive', 'run 1', 'drive', 'run 2', 'case'])
    })

    it('holds every outcome in order', async () => {
      const records = [aRunRecord(), aRunRecord({ unscriptedAsks: ['ask_user: which?'] })]
      const drive = vi.fn<() => Promise<RunRecord>>()
      records.forEach((record) => drive.mockResolvedValueOnce(record))

      const tally = await new CaseRunner({ drive } as unknown as TurnDriver, aReporter()).runCase(
        anEvalCase({ runs: 2 }),
      )

      expect(tally.outcomes.map((outcome) => outcome.constructor)).toEqual([RunPassed, RunFailed])
    })
  })
})
