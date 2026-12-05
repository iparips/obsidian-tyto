import { describe, expect, it } from 'vitest'
import { SuiteRunReader } from '../suite-run-reader'
import { RunGitFn } from '../git-state'

const gitAnswering =
  (status: string): RunGitFn =>
  (args) =>
    args[0] === 'rev-parse' ? 'abc1234\n' : status

const readWith = (env: Record<string, string>, status: string) => {
  const run = SuiteRunReader.read('mistral', 'mistral-medium-latest', '', env, gitAnswering(status))
  return { commit: run.commit, uncommittedChanges: run.uncommittedChanges }
}

describe('SuiteRunReader', () => {
  describe('read', () => {
    it('takes the commit from git, clean when nothing under src or evals changed', () => {
      expect(readWith({}, '')).toEqual({ commit: 'abc1234', uncommittedChanges: false })
    })

    it('marks a working tree with changes under src or evals as uncommitted', () => {
      expect(readWith({}, ' M src/main.ts\n')).toEqual({
        commit: 'abc1234',
        uncommittedChanges: true,
      })
    })

    it('takes seven characters of GITHUB_SHA as a clean commit in Actions', () => {
      expect(readWith({ GITHUB_SHA: 'fedcba9876543210' }, ' M src/main.ts\n')).toEqual({
        commit: 'fedcba9',
        uncommittedChanges: false,
      })
    })

    it('records the provider, model, reasoning effort and plugin version', () => {
      const run = SuiteRunReader.read(
        'mistral',
        'mistral-medium-latest',
        'high',
        {},
        gitAnswering(''),
      )

      expect([run.provider, run.model, run.reasoningEffort, run.pluginVersion]).toEqual([
        'mistral',
        'mistral-medium-latest',
        'high',
        '0.5.6',
      ])
    })
  })
})
