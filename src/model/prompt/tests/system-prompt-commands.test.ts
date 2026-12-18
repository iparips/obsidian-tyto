import { describe, expect, it } from 'vitest'
import { SkillSection } from '../system-prompt-sections/skill-section'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import { AgentsMdChain } from '../../../agents'
import { catalogue, systemPromptText } from '../../../testUtils/model/system-prompt-texts'

describe('the prompt messages', () => {
  describe('when the catalogue has entries', () => {
    // The names sit with the rules that describe them, so neither reads without
    // the other.
    it('lists one line per skill beside the rules', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('tidy-notes - Tidies a note.')
      expect(prompt).toContain('weekly-review - Reviews.')
    })

    it('states the rules above the names they describe', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt.indexOf('Call load_skill')).toBeLessThan(
        prompt.indexOf('tidy-notes - Tidies a note.'),
      )
    })

    it('names no skill when the vault defines none', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], [])

      expect(prompt).not.toContain('Match the user against these')
    })

    it('names each skill beside the rules, so neither reads without the other', () => {
      expect(systemPromptText(new AgentsMdChain(), [], catalogue)).toContain(
        'tidy-notes - Tidies a note.',
      )
    })

    it('keeps the rules in the standing rules, since how a skill works is fixed', () => {
      expect(systemPromptText(new AgentsMdChain(), [], catalogue)).toContain(
        'This vault defines the skills listed below',
      )
    })

    it('states the single-note rule when the catalogue has entries', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain(SkillSection.rules(false))
    })

    it('omits the note content when the prompt is built', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).not.toContain('Note path:')
    })
  })

  describe('when the catalogue is empty', () => {
    it('omits the skills section when the catalogue is empty', () => {
      const prompt = systemPromptText()

      expect(prompt).not.toContain('This vault defines the skills listed below')
    })

    it('produces the same prompt when the catalogue is omitted entirely', () => {
      const prompt = systemPromptText()

      expect(prompt).toBe(systemPromptText())
    })
  })

  describe('when the vault allows commands', () => {
    const catalogue = [
      new AllowedObsidianCommand('daily-notes:goto-today', 'Open todays daily note'),
      new AllowedObsidianCommand('shopping:add', 'Add to shopping list'),
    ]

    it('lists one line per command when the catalogue has entries', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('daily-notes:goto-today - Open todays daily note')
      expect(prompt).toContain('shopping:add - Add to shopping list')
    })

    it('tells the model to decline a command it cannot identify when commands exist', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('Decline a command whose effect you cannot determine')
    })

    // The panel asked "should I open Todo?" for a destination a command reached,
    // then ran that command unchanged next turn. A destination the commands
    // resolve is not the ambiguity the clarifying-question rule is about.
    it('tells the model a destination a command opens is resolved rather than ambiguous', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('is resolved, not ambiguous')
    })

    it('tells the model that asking whether to run a command writes nothing', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('ends the turn having written nothing')
    })

    it('tells the model to prefer a listed command that opens the destination', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('prefer a listed command that opens it')
    })

    it('tells the model to edit the note it is on rather than navigate to it', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('when it is the destination, edit it and')
    })

    it('tells the model a command opening another day is not the way to reach today', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('A command that opens a different day is not the way to reach today')
    })

    it('tells the model a command only opens the note, so a matched skill still leads', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('A command only opens the note.')
    })

    it('tells the model to search only when no command reaches the destination', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue, [], true)

      expect(prompt).toContain(
        'Search for the note only when no listed command reaches it, then open what you found.',
      )
    })

    it('states the preference identically whichever mode is on, since the mode is not in the prompt', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).not.toContain('confirm')
    })

    it('tells the model to ask only when no command and no search resolves the destination', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue, [], true)

      expect(prompt).toContain(
        'Ask only when no listed command and no search resolves what the instruction named:',
      )
    })

    it('tells the model to offer suggestions when the answer is not a note', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('Offer suggestions when the answer is not a note')
    })

    // Asking which of several notes the user meant is what choose_note is for.
    // Left in the question rules, it routes the model to ask in prose, which is
    // the second question the choosing-the-note spec exists to remove.
    it('tells the model never to ask which of several notes the user meant', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue, [], true)

      expect(prompt).toContain('Never ask which of several notes the user meant.')
    })

    it('names several matching notes nowhere as a reason to ask, since choosing covers it', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).not.toContain('when several notes match equally')
    })
  })
})
