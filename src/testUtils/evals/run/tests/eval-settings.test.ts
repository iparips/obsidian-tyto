import { describe, expect, it } from 'vitest'
import { stringify } from 'yaml'
import { EvalSettings } from '../eval-settings'
import { EvalCaseParser } from '../../case/parse/eval-case-parser'
import { EvalCase } from '../../case/eval-case'

const aCase = (given: Record<string, unknown> = {}): EvalCase => {
  const attempt = EvalCaseParser.parse(
    'group/id.yaml',
    stringify({
      test_intent: 'd',
      rationale: '- r',
      given: { today: '2026-11-19', ...given },
      when: { utterances: ['u'] },
      then: { tool_calls: { no_edit: true } },
    }),
  )
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

describe('EvalSettings', () => {
  describe('build', () => {
    it('fixes the suite settings around the given model and effort, with daily-notes allowed and confirm mode', () => {
      expect(EvalSettings.build(aCase(), 'some-model', 'low')).toEqual({
        provider: 'mistral',
        mistralApiKey: '',
        editModel: 'some-model',
        skillsPath: '0 - Meta/Skills',
        commandAllowList: ['daily-notes'],
        searchEnabled: true,
        openMode: 'confirm',
        transcriptCopyEnabled: false,
        maxTurnSteps: 20,
        reasoningEffort: 'low',
      })
    })

    it('takes the turn step budget from the case when it sets one', () => {
      expect(EvalSettings.build(aCase({ turn_step_budget: 5 }), 'some-model').maxTurnSteps).toBe(5)
    })

    it('turns search off for a case that turns it off', () => {
      expect(EvalSettings.build(aCase({ search_enabled: false }), 'some-model').searchEnabled).toBe(
        false,
      )
    })

    it('takes open mode from the case', () => {
      expect(EvalSettings.build(aCase({ open_mode: 'auto' }), 'some-model').openMode).toBe('auto')
    })

    it('allows each declared command after daily-notes', () => {
      const commands = [{ id: 'app:inbox', name: 'Inbox', opens: 'Inbox.md' }]

      expect(EvalSettings.build(aCase({ commands }), 'some-model').commandAllowList).toEqual([
        'daily-notes',
        'app:inbox',
      ])
    })
  })
})
