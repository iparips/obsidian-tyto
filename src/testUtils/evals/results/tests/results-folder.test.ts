import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ResultsFolder } from '../results-folder'
import { SuiteRun } from '../../suite-run/suite-run'
import { CaseTally } from '../../report/case-tally'
import { RunFailed, RunPassed } from '../../check/run-outcome'
import { anEvalCase } from '../../eval-case-builder'
import { aRunRecord } from '../../run-record-builder'
import {
  BROKEN,
  CASE,
  SUITE_RUN,
  filesUnder,
  readResults,
  readUnder,
} from './results-folder-fixtures'

describe('ResultsFolder', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'eval-results-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  const create = (suiteRun: SuiteRun = SUITE_RUN) => ResultsFolder.create(suiteRun, root)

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
        readUnder(folder, 'questions-about-my-notes/mornington-walk/run-2-transcript.md'),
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
})
