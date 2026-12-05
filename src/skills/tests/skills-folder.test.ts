import { describe, expect, it } from 'vitest'
import { SkillsFolder } from '../skills-folder'

describe('SkillsFolder', () => {
  describe('contains', () => {
    describe('when the skills path is set', () => {
      const folder = SkillsFolder.at('Meta/Skills')

      it('contains a note inside the folder', () => {
        expect(folder.contains('Meta/Skills/SKILL.md')).toBe(true)
      })

      it('contains a note in a nested folder', () => {
        expect(folder.contains('Meta/Skills/journal/references/format.md')).toBe(true)
      })

      it('does not contain a note in a sibling folder sharing the name as a prefix', () => {
        expect(folder.contains('Meta/Skills Old/journal/SKILL.md')).toBe(false)
      })

      it('does not contain a note elsewhere in the vault', () => {
        expect(folder.contains('Journal/2026-12-05.md')).toBe(false)
      })
    })

    describe('when the skills path is written with a trailing slash', () => {
      it('contains a note inside the folder', () => {
        expect(SkillsFolder.at('Meta/Skills/').contains('Meta/Skills/SKILL.md')).toBe(true)
      })
    })

    describe('when the skills path is empty or blank', () => {
      it('contains no note', () => {
        expect(SkillsFolder.at('  ').contains('Meta/Skills/SKILL.md')).toBe(false)
      })
    })
  })
})
