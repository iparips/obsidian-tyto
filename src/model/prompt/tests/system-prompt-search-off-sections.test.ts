import { describe, expect, it } from 'vitest'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import { AgentsMdChain } from '../../../agents'
import { SkillSection } from '../system-prompt-sections/skill-section'
import { catalogue, systemPromptText } from '../../../testUtils/model/system-prompt-texts'

const SEARCH_LINE =
  'Search for the note only when no listed command reaches it, then open what you found.'

const commands = [
  new AllowedObsidianCommand('daily-notes:goto-today', 'Open todays daily note'),
  new AllowedObsidianCommand('shopping:add', 'Add to shopping list'),
]

const commandsOnly = () => systemPromptText(new AgentsMdChain(), commands, [], false)

const questionSectionOf = (prompt: string) =>
  prompt.slice(prompt.indexOf('You can ask the user one question'))

describe('the prompt messages', () => {
  describe('when the vault allows commands and search is off', () => {
    it('leaves out the line telling the model to search', () => {
      expect(commandsOnly()).not.toContain(SEARCH_LINE)
    })

    it('still lists one line per command', () => {
      expect(commandsOnly()).toContain(
        'first and let its steps say what to do once the note is open.\ndaily-notes:goto-today - Open todays daily note\nshopping:add - Add to shopping list',
      )
    })

    it('tells the model to ask only when the instruction itself is unclear', () => {
      expect(commandsOnly()).toContain('Ask only when the instruction itself is unclear.')
    })

    it('says a note no listed command opens gets the search-off reply, not a question', () => {
      expect(commandsOnly()).toContain(
        'is not a reason to ask: it needs search, so give the search-off reply instead.',
      )
    })

    it('names neither choose_note nor a search in the question rules', () => {
      const questions = questionSectionOf(commandsOnly())

      expect([
        questions.includes('choose_note'),
        /\bsearch (finds|resolves)/.test(questions),
      ]).toEqual([false, false])
    })

    it('keeps never asking permission, and offering suggestions', () => {
      const questions = questionSectionOf(commandsOnly())

      expect([
        questions.includes('Never ask permission to do what the user already asked for.'),
        questions.includes('Offer suggestions when the answer is not a note'),
      ]).toEqual([true, true])
    })
  })

  describe('when the vault defines skills and search is off', () => {
    it('carries the search-off note rules beside the catalogue', () => {
      expect(systemPromptText(new AgentsMdChain(), [], catalogue, false)).toContain(
        `${SkillSection.rules(false)}\n\nMatch the user against these`,
      )
    })

    it("tells the model to reach the skill's note with a listed command where one opens it", () => {
      expect(SkillSection.rules(false)).toContain(
        'The skill names the note it wants. Reach it with a listed command where one\nopens it.',
      )
    })

    it('says reaching it otherwise needs search, so give the search-off reply', () => {
      expect(SkillSection.rules(false)).toContain(
        'Where none does, reaching it needs search, which is turned off: give\nthe search-off reply above.',
      )
    })

    it('says nothing of a search built on a guess, or of a searched path the user picks', () => {
      const rules = SkillSection.rules(false)

      expect([
        rules.includes('built on a guess'),
        rules.includes('until the user picks it'),
      ]).toEqual([false, false])
    })
  })

  describe('when the vault defines no skills', () => {
    it('adds no section, whatever searchEnabled is', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).not.toContain(
        'This vault defines the skills listed below',
      )
    })
  })
})
