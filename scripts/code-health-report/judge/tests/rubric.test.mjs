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

    it('returns SKILL.md first, then every other file under the folder by path', () => {
      mkdirSync(join(dir, 'guides/java'), { recursive: true })
      writeFileSync(join(dir, 'SKILL.md'), 'skill')
      writeFileSync(join(dir, 'guides/naming.md'), 'naming')
      writeFileSync(join(dir, 'guides/java/blocks.md'), 'blocks')
      writeFileSync(join(dir, 'about.txt'), 'about')

      expect(Rubric.read({ CODE_HEALTH_RUBRIC_DIR: dir })).toEqual({
        dir,
        files: [
          { path: 'SKILL.md', text: 'skill' },
          { path: 'about.txt', text: 'about' },
          { path: 'guides/java/blocks.md', text: 'blocks' },
          { path: 'guides/naming.md', text: 'naming' },
        ],
      })
    })

    it('leaves out a dot file and anything in a dot folder', () => {
      mkdirSync(join(dir, '.git'))
      writeFileSync(join(dir, 'SKILL.md'), 'skill')
      writeFileSync(join(dir, '.DS_Store'), 'finder')
      writeFileSync(join(dir, '.git/HEAD'), 'ref')

      expect(Rubric.read({ CODE_HEALTH_RUBRIC_DIR: dir }).files).toEqual([
        { path: 'SKILL.md', text: 'skill' },
      ])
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
