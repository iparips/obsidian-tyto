import { describe, expect, it } from 'vitest'
import { ModelCapabilities } from '../model-capabilities'
import { AllowedObsidianCommand } from '../../commands/models/allowed-obsidian-command'
import { Skill } from '../../skills'

const COMMAND = new AllowedObsidianCommand('daily-notes', 'Open today')
const SKILL = new Skill('journal', 'Writes the daily note.', 'Skills/journal.md')

describe('ModelCapabilities', () => {
  describe('hasCommands', () => {
    it('is false with no commands', () => {
      expect(new ModelCapabilities([], false, []).hasCommands()).toBe(false)
    })

    it('is true with a command', () => {
      expect(new ModelCapabilities([COMMAND], false, []).hasCommands()).toBe(true)
    })
  })

  describe('definesSkills', () => {
    it('is false with no skills', () => {
      expect(new ModelCapabilities([], false, []).definesSkills()).toBe(false)
    })

    it('is true with a skill', () => {
      expect(new ModelCapabilities([], false, [SKILL]).definesSkills()).toBe(true)
    })
  })
})
