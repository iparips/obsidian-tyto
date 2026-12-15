import { describe, expect, it } from 'vitest'
import { JUDGE_INSTRUCTIONS, JudgePrompt } from '../judge-prompt.mjs'

const RUBRIC = [{ path: 'SKILL.md', text: '# Code Generation\n' }]

describe('JudgePrompt', () => {
  describe('buildSystemPrompt', () => {
    it('lists each rule to skip under Checked elsewhere, before the rubric', () => {
      expect(JudgePrompt.buildSystemPrompt(RUBRIC, ['Size limits', 'Comments'])).toBe(
        [
          JUDGE_INSTRUCTIONS,
          '',
          '## Checked elsewhere',
          '',
          '- Size limits',
          '- Comments',
          '',
          '## Rubric',
          '',
          '=== SKILL.md',
          '',
          '# Code Generation',
          '',
        ].join('\n'),
      )
    })

    it('has no Checked elsewhere heading with no rules to skip', () => {
      expect(JudgePrompt.buildSystemPrompt(RUBRIC, [])).not.toContain('## Checked elsewhere')
    })
  })

  describe('buildFilePrompt', () => {
    it('lists ranges of changed lines and ends with the diff for a modified source file', () => {
      const lines = Array.from({ length: 40 }, (_, index) => `line ${index + 1}`)
      const file = {
        path: 'src/a.ts',
        status: 'modified',
        diff: 'diff --git a/src/a.ts b/src/a.ts\n',
        changedLines: [12, 13, 14, 15, 16, 17, 18, 40],
      }

      const prompt = JudgePrompt.buildFilePrompt(file, `${lines.join('\n')}\n`, false)

      expect(prompt.split('\n').slice(0, 5)).toEqual([
        'Path: src/a.ts',
        'Kind: source file, modified',
        'Changed lines: 12-18, 40',
        '',
        'The file, each line numbered:',
      ])
      expect(
        prompt.endsWith('The change against the merge base:\ndiff --git a/src/a.ts b/src/a.ts\n'),
      ).toBe(true)
    })

    it('reads test file, added and every line, with no change section, for an added test file', () => {
      const file = { path: 'src/a.test.ts', status: 'added', diff: null, changedLines: [1] }

      expect(JudgePrompt.buildFilePrompt(file, 'x\n', true)).toBe(
        [
          'Path: src/a.test.ts',
          'Kind: test file, added',
          'Changed lines: every line',
          '',
          'The file, each line numbered:',
          '1  x',
          '',
        ].join('\n'),
      )
    })
  })

  describe('numberLines', () => {
    it('pads line 1 to the width of line 120', () => {
      const text = Array.from({ length: 120 }, () => 'x').join('\n')

      expect(JudgePrompt.numberLines(text).split('\n')[0]).toBe('  1  x')
    })
  })

  describe('buildSchema', () => {
    it('holds both rules in the rule enum', () => {
      const schema = JudgePrompt.buildSchema(['Naming: Methods', 'Comments: Default'])

      expect(schema.properties.findings.items.properties.rule).toEqual({
        enum: ['Naming: Methods', 'Comments: Default'],
      })
    })
  })

  describe('hashSystemPrompt', () => {
    it('hashes the same prompt to the same 12 hex characters, and a changed one differently', () => {
      const hash = JudgePrompt.hashSystemPrompt('prompt')

      expect([
        hash,
        JudgePrompt.hashSystemPrompt('prompt') === hash,
        JudgePrompt.hashSystemPrompt('prompT') === hash,
      ]).toEqual([expect.stringMatching(/^[0-9a-f]{12}$/), true, false])
    })
  })
})
