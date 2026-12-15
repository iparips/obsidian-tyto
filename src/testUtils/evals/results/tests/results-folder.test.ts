import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { ResultsFolder } from '../results-folder'
import { SuiteRun } from '../../suite-run/suite-run'
import { CaseTally } from '../../report/case-tally'
import { CheckedAssertion } from '../../check/checked-assertion'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'
import { TurnDriver } from '../../run/turn-driver'
import { SampleVault } from '../../vault/sample-vault'
import { CaseChecker } from '../../check/case-checker'
import { ChatProvider } from '../../../../model/providers/types'
import { Outcomes } from '../../../../shared/models/outcome'
import { aTextTurn } from '../../../builders'
import { EVAL_MODEL, EVAL_REASONING_EFFORT } from '../../eval-config'

const CASE = anEvalCase({
  id: 'mornington-walk',
  group: 'questions-about-my-notes',
  testIntent: 'Finds the walk',
  rationale: '- Only Week-46 holds it',
  runs: 2,
})
const BROKEN = CheckedAssertion.broken(
  'conversation',
  'answer.contains',
  'Saltmarsh',
  'Kestrel Ridge',
)

const filesUnder = (folder: string): string[] =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
    .sort()

describe('ResultsFolder', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'eval-results-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
    vi.unstubAllEnvs()
  })

  const SUITE_RUN: SuiteRun = {
    commit: 'abc1234',
    uncommittedChanges: false,
    provider: 'mistral',
    model: 'mistral-medium-latest',
    reasoningEffort: '',
    pluginVersion: '0.5.6',
    startedAt: new Date(Date.UTC(2026, 11, 5, 0, 23, 25)),
  }

  const create = (suiteRun: SuiteRun = SUITE_RUN) => ResultsFolder.create(suiteRun, root)

  const readResults = (folder: ResultsFolder) =>
    JSON.parse(readFileSync(join(folder.getResultsPath(), 'results.json'), 'utf8'))

  describe('create', () => {
    it('names the folder with the start time, the commit and the model', () => {
      expect(create().getResultsPath()).toBe(
        join(root, '2026-12-05T00-23-25Z-abc1234-mistral-medium-latest'),
      )
    })

    it('marks a run with uncommitted changes as dirty', () => {
      expect(create({ ...SUITE_RUN, uncommittedChanges: true }).getResultsPath()).toBe(
        join(root, '2026-12-05T00-23-25Z-abc1234-dirty-mistral-medium-latest'),
      )
    })
  })

  describe('reportRun', () => {
    it("writes the run's log and its transcript, byte for byte", () => {
      const folder = create()

      folder.reportRun(
        CASE,
        2,
        aRunRecord({ transcript: '# Transcript\n\nrun 2\n' }),
        new RunFailed([BROKEN]),
      )

      expect([
        filesUnder(folder.getResultsPath()),
        readFileSync(
          join(
            folder.getResultsPath(),
            'questions-about-my-notes/mornington-walk/run-2-transcript.md',
          ),
          'utf8',
        ),
      ]).toEqual([
        [
          'questions-about-my-notes/mornington-walk/run-2-transcript.md',
          'questions-about-my-notes/mornington-walk/run-2.md',
        ],
        '# Transcript\n\nrun 2\n',
      ])
    })
  })

  describe('reportCase', () => {
    it('rewrites results.json with every case so far, not yet finished', () => {
      const folder = create()
      const other = anEvalCase({
        id: 'massage-therapist',
        group: 'questions-about-my-notes',
        runs: 1,
      })

      folder.reportCase(
        CaseTally.of(CASE, [new RunPassed([]), new RunPassed([])], [aRunRecord(), aRunRecord()]),
      )
      folder.reportCase(CaseTally.of(other, [new RunPassed([])], [aRunRecord()]))

      const results = readResults(folder)
      expect([
        results.run.finishedAt,
        results.run.duration,
        results.groups[0].cases.map((one: { id: string }) => one.id),
      ]).toEqual([null, null, ['mornington-walk', 'massage-therapist']])
    })

    it('writes results.json, report.html and summary.md beside the case folders', () => {
      const folder = create()

      folder.reportCase(CaseTally.of(CASE, [new RunPassed([])], [aRunRecord()]))

      expect(filesUnder(folder.getResultsPath())).toEqual([
        'report.html',
        'results.json',
        'summary.md',
      ])
    })
  })

  describe('reportSuite', () => {
    const ZERO = { median: 0, highest: 0 }
    const NO_REFUSALS = { skills: 0, noteNotChosen: 0, repeatedLookup: 0, anchor: 0, other: 0 }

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
      const attempt = SampleVault.load()
      if (attempt.hasFailed()) throw new Error(attempt.message)
      const complete = vi
        .fn<ChatProvider['complete']>()
        .mockResolvedValue(Outcomes.success(aTextTurn('done')))
      const evalCase = anEvalCase({
        target: 'Inbox.md',
        expectations: {
          vault: { note: null, changedOnly: [] },
          toolCalls: null,
          conversation: null,
          turns: new Map(),
        },
        runs: 1,
      })
      const record = await new TurnDriver(
        attempt.value,
        { complete },
        {
          ...SUITE_RUN,
          model: EVAL_MODEL,
          reasoningEffort: EVAL_REASONING_EFFORT,
        },
      ).drive(evalCase)
      const folder = create()
      const failing = new RunFailed([
        BROKEN,
        ...(CaseChecker.check(evalCase, record) as RunPassed).assertions,
      ])

      folder.reportRun(evalCase, 1, record, failing)
      folder.reportCase(CaseTally.of(evalCase, [failing], [record]))
      folder.reportSuite()

      const files = filesUnder(folder.getResultsPath()).map((file) =>
        readFileSync(join(folder.getResultsPath(), file), 'utf8'),
      )
      expect(files.filter((content) => content.includes(key))).toEqual([])
    })
  })
})
