import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ResultsFolder } from '../results-folder'
import { CaseTally } from '../../report/case-tally'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { EvalCase } from '../../case/eval-case'
import { aCaseExpectations, anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'
import { RunRecord } from '../../run/run-record'
import { TurnDriver } from '../../run/turn-driver'
import { SampleVault } from '../../vault/sample-vault'
import { CaseChecker } from '../../check/case-checker'
import { ChatProvider } from '../../../../model/providers/types'
import { Outcomes } from '../../../../shared/models/outcome'
import { aTextTurn } from '../../../builders'
import { EVAL_MODEL, EVAL_REASONING_EFFORT } from '../../eval-config'
import {
  BROKEN,
  CASE,
  SUITE_RUN,
  filesUnder,
  readResults,
  readUnder,
} from './results-folder-fixtures'

// One run of the case through the shipped wiring over the sample vault, as the suite
// drives it, with a model that replies at once.
const driveRealRun = (evalCase: EvalCase): Promise<RunRecord> => {
  const attempt = SampleVault.load()
  if (attempt.hasFailed()) throw new Error(attempt.message)
  const complete = vi
    .fn<ChatProvider['complete']>()
    .mockResolvedValue(Outcomes.success(aTextTurn('done')))
  const suiteRun = { ...SUITE_RUN, model: EVAL_MODEL, reasoningEffort: EVAL_REASONING_EFFORT }
  return new TurnDriver(attempt.value, { complete }, suiteRun).drive(evalCase)
}

describe('ResultsFolder', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'eval-results-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
    vi.unstubAllEnvs()
  })

  const create = () => ResultsFolder.create(SUITE_RUN, root)

  describe('reportSuite', () => {
    const ZERO = { median: 0, highest: 0 }
    const NO_REFUSALS = { skills: 0, noteNotChosen: 0, repeatedLookup: 0, anchor: 0, other: 0 }

    // eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
    it('stamps the finish, after the run block and each group with its cases and failed runs', () => {
      const folder = create()
      const tally = CaseTally.of(
        CASE,
        [new RunPassed([]), new RunFailed([BROKEN])],
        [aRunRecord(), aRunRecord()],
      )

      folder.reportCase(tally)
      folder.reportSuite()

      const results = readResults(folder)
      expect(results).toEqual({
        run: {
          commit: 'abc1234',
          uncommittedChanges: false,
          provider: 'mistral',
          model: 'mistral-medium-latest',
          reasoningEffort: '',
          pluginVersion: '0.5.6',
          startedAt: '2026-12-05T00:23:25.000Z',
          finishedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
          duration: expect.any(String),
          spend: {
            promptTokens: 0,
            completionTokens: 0,
            callsWithoutUsage: 0,
            modelCalls: 0,
            toolCalls: 0,
            modelTimeMs: 0,
            costUsd: 0,
            refusals: NO_REFUSALS,
          },
        },
        groups: [
          {
            group: 'questions-about-my-notes',
            title: 'Questions about my notes',
            passed: 0,
            failed: 1,
            errored: 0,
            passedEveryRun: 0,
            cases: [
              {
                id: 'mornington-walk',
                testIntent: 'Finds the walk',
                rationale: '- Only Week-46 holds it',
                verdict: 'fail',
                passRate: 0.5,
                passedEveryRun: false,
                threshold: 0.8,
                issue:
                  'conversation.answer.contains broke in 1 of 2 runs: expected Saltmarsh, got Kestrel Ridge',
                failedRuns: [
                  {
                    run: 2,
                    outcome: 'failed',
                    failed: [
                      {
                        section: 'conversation',
                        assertion: 'answer.contains',
                        expected: 'Saltmarsh',
                        actual: 'Kestrel Ridge',
                      },
                    ],
                    log: 'questions-about-my-notes/mornington-walk/run-2.md',
                    transcript: 'questions-about-my-notes/mornington-walk/run-2-transcript.md',
                  },
                ],
                spend: {
                  promptTokens: ZERO,
                  completionTokens: ZERO,
                  modelCalls: ZERO,
                  toolCalls: ZERO,
                  modelTimeMs: ZERO,
                  costUsd: ZERO,
                  partialRuns: 0,
                  refusals: NO_REFUSALS,
                  runs: [1, 2].map((run) => ({
                    run,
                    promptTokens: 0,
                    completionTokens: 0,
                    callsWithoutUsage: 0,
                    modelCalls: 0,
                    toolCalls: 0,
                    modelTimeMs: 0,
                    costUsd: 0,
                    refusals: NO_REFUSALS,
                  })),
                },
              },
            ],
          },
        ],
      })
    })

    it('leaves the API key out of every file it writes', async () => {
      const key = 'sk-known-eval-key-0000'
      vi.stubEnv('MISTRAL_API_KEY', key)
      const evalCase = anEvalCase({
        target: 'Inbox.md',
        expectations: aCaseExpectations({ vault: { note: null, changedOnly: [] } }),
        runs: 1,
      })
      const record = await driveRealRun(evalCase)
      const folder = create()
      const failing = new RunFailed([
        BROKEN,
        ...(CaseChecker.check(evalCase, record) as RunPassed).assertions,
      ])

      folder.reportRun(evalCase, 1, record, failing)
      folder.reportCase(CaseTally.of(evalCase, [failing], [record]))
      folder.reportSuite()

      const files = filesUnder(folder.getResultsPath()).map((file) => readUnder(folder, file))
      expect(files.filter((content) => content.includes(key))).toEqual([])
    })
  })
})
