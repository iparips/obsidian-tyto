import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { ResultsFolder } from '../results-folder'
import { SuiteRun } from '../../suite-run/suite-run'
import { CheckedAssertion } from '../../check/checked-assertion'
import { anEvalCase } from '../../eval-case-builder'

export const CASE = anEvalCase({
  id: 'mornington-walk',
  group: 'questions-about-my-notes',
  testIntent: 'Finds the walk',
  rationale: '- Only Week-46 holds it',
  runs: 2,
})
export const BROKEN = CheckedAssertion.broken(
  'conversation',
  'answer.contains',
  'Saltmarsh',
  'Kestrel Ridge',
)
export const SUITE_RUN: SuiteRun = {
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: 'mistral-medium-latest',
  reasoningEffort: '',
  pluginVersion: '0.5.6',
  startedAt: new Date(Date.UTC(2026, 11, 5, 0, 23, 25)),
}

export const filesUnder = (folder: string): string[] =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
    .sort()

export const readUnder = (folder: ResultsFolder, path: string): string =>
  readFileSync(join(folder.getResultsPath(), path), 'utf8')

export const readResults = (folder: ResultsFolder) => JSON.parse(readUnder(folder, 'results.json'))
