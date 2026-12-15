import { describe, expect, it } from 'vitest'
import { SuiteRun } from '../suite-run'
import { SuiteRunLabel } from '../suite-run-label'

const runWith = (uncommittedChanges: boolean): SuiteRun => ({
  commit: 'abc1234',
  uncommittedChanges,
  provider: 'mistral',
  model: 'mistral-medium-latest',
  reasoningEffort: '',
  pluginVersion: '0.5.6',
  startedAt: new Date('2026-12-05T00:23:25Z'),
})

describe('SuiteRunLabel', () => {
  describe('describe', () => {
    it('names the commit, model and plugin when the tree is clean', () => {
      expect(SuiteRunLabel.describe(runWith(false))).toBe(
        'Commit abc1234. Model mistral-medium-latest. Plugin 0.5.6.',
      )
    })

    it('says so after the commit when there are uncommitted changes', () => {
      expect(SuiteRunLabel.describe(runWith(true))).toBe(
        'Commit abc1234, with uncommitted changes. Model mistral-medium-latest. Plugin 0.5.6.',
      )
    })
  })
})
