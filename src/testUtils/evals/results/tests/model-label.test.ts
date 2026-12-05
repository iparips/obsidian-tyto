import { describe, expect, it } from 'vitest'
import { ModelLabel } from '../model-label'
import { SuiteRun } from '../suite-run'

const runAt = (reasoningEffort: string): SuiteRun => ({
  commit: 'abc1234',
  uncommittedChanges: false,
  provider: 'mistral',
  model: 'zai-glm-5-3-flash',
  reasoningEffort,
  pluginVersion: '0.5.6',
  startedAt: new Date('2026-12-05T00:23:25Z'),
})

describe('ModelLabel', () => {
  describe('describe', () => {
    it('names the model alone when no effort was sent', () => {
      expect(ModelLabel.describe(runAt(''))).toBe('zai-glm-5-3-flash')
    })

    it('adds the effort when one was sent', () => {
      expect(ModelLabel.describe(runAt('low'))).toBe('zai-glm-5-3-flash, reasoning low')
    })
  })

  describe('describeForPath', () => {
    it('names the model alone when no effort was sent', () => {
      expect(ModelLabel.describeForPath(runAt(''))).toBe('zai-glm-5-3-flash')
    })

    it('adds the effort as a folder name suffix when one was sent', () => {
      expect(ModelLabel.describeForPath(runAt('low'))).toBe('zai-glm-5-3-flash-reasoning-low')
    })
  })
})
