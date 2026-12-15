import { describe, expect, it } from 'vitest'
import { GitState, RunGitFn } from '../git-state'

const gitAnswering =
  (status: string): RunGitFn =>
  (args) =>
    args[0] === 'rev-parse' ? 'abc1234\n' : status

describe('GitState', () => {
  describe('read', () => {
    it('takes the commit from git, clean when nothing under src or evals changed', () => {
      expect(GitState.read({}, gitAnswering(''))).toEqual({
        commit: 'abc1234',
        uncommittedChanges: false,
      })
    })

    it('marks a working tree with changes under src or evals as uncommitted', () => {
      expect(GitState.read({}, gitAnswering(' M src/main.ts\n'))).toEqual({
        commit: 'abc1234',
        uncommittedChanges: true,
      })
    })

    it('takes seven characters of GITHUB_SHA as a clean commit in Actions', () => {
      expect(
        GitState.read({ GITHUB_SHA: 'fedcba9876543210' }, gitAnswering(' M src/main.ts\n')),
      ).toEqual({
        commit: 'fedcba9',
        uncommittedChanges: false,
      })
    })
  })
})
