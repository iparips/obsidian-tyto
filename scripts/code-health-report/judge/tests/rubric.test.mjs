import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Rubric } from '../rubric.mjs'

describe('Rubric', () => {
  describe('read', () => {
    let dir

    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'rubric-'))
    })

    afterEach(() => {
      rmSync(dir, { recursive: true, force: true })
    })

    it('returns SKILL.md first, then the references in name order', () => {
      mkdirSync(join(dir, 'references'))
      writeFileSync(join(dir, 'SKILL.md'), 'skill')
      writeFileSync(join(dir, 'references/naming.md'), 'naming')
      writeFileSync(join(dir, 'references/blocks.md'), 'blocks')

      expect(Rubric.read({ CODE_HEALTH_RUBRIC_DIR: dir })).toEqual({
        dir,
        files: [
          { path: 'SKILL.md', text: 'skill' },
          { path: 'references/blocks.md', text: 'blocks' },
          { path: 'references/naming.md', text: 'naming' },
        ],
      })
    })

    it('throws naming CODE_HEALTH_RUBRIC_DIR when it is unset', () => {
      expect(() => Rubric.read({})).toThrow(
        "CODE_HEALTH_RUBRIC_DIR is not set; point it at the code-generation skill's folder",
      )
    })

    it('throws naming the folder when it holds no SKILL.md', () => {
      expect(() => Rubric.read({ CODE_HEALTH_RUBRIC_DIR: dir })).toThrow(
        `CODE_HEALTH_RUBRIC_DIR ${dir} holds no SKILL.md`,
      )
    })
  })

  describe('listRules', () => {
    it('returns each ## and ### heading prefixed with the title', () => {
      const text = ['# Naming', '', '## Methods', 'text', '### Verbs', '## Values'].join('\n')

      expect(Rubric.listRules([{ path: 'references/naming.md', text }])).toEqual([
        'Naming: Methods',
        'Naming: Verbs',
        'Naming: Values',
      ])
    })

    it('leaves out a heading inside a code fence', () => {
      const text = ['# Naming', '```bash', '## not a rule', '```', '## Methods'].join('\n')

      expect(Rubric.listRules([{ path: 'SKILL.md', text }])).toEqual(['Naming: Methods'])
    })
  })
})
