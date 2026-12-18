import { describe, expect, it } from 'vitest'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import { AgentsMdChain } from '../../../agents'
import { systemPromptText } from '../../../testUtils/model/system-prompt-texts'

const SETTINGS_LINK = "[Tyto's settings](obsidian://tyto-settings)"
const SUMMARY_LINE = 'When you are done, respond with a one-sentence summary of what changed.'
const COMMAND_LINE = 'A note a listed command opens needs no search: run the command as usual.'

const commands = [new AllowedObsidianCommand('daily-notes:goto-today', 'Open todays daily note')]

const withCommands = (searchEnabled: boolean) =>
  systemPromptText(new AgentsMdChain(), commands, [], searchEnabled)

const isBetween = (prompt: string, before: string, text: string, after: string) =>
  prompt.indexOf(before) < prompt.indexOf(text) && prompt.indexOf(text) < prompt.indexOf(after)

describe('the prompt messages', () => {
  describe('when search is off and the vault allows no commands', () => {
    it('says searching the vault is turned off', () => {
      expect(systemPromptText()).toContain('Searching the vault is turned off.')
    })

    it('says a request about other notes, or naming another note, needs search', () => {
      expect(systemPromptText()).toContain(
        'A request needs search when it asks about notes other than this one, or names\nanother note to edit or open.',
      )
    })

    it('gives the reply naming Search the vault to answer questions', () => {
      expect(systemPromptText()).toContain(
        'Reply instead: "Searching your vault is turned off. Turn on Search the vault to\nanswer questions in',
      )
    })

    it("gives the link as [Tyto's settings](obsidian://tyto-settings)", () => {
      expect(systemPromptText()).toContain(SETTINGS_LINK)
    })

    it('tells the model a question about this note is answered from it, writing nothing', () => {
      expect(systemPromptText()).toContain(
        'A question about this note itself needs no search: answer it in your reply from\nthe note, and write nothing to it.',
      )
    })

    it('tells the model dictation and edits to this note need no search', () => {
      expect(systemPromptText()).toContain('Dictated content and edits to this note need no search')
    })

    it('states the search-off rules after the reach line and before the summary line', () => {
      const prompt = systemPromptText()

      expect(
        isBetween(
          prompt,
          'You cannot read or write any file',
          'Searching the vault is turned off.',
          SUMMARY_LINE,
        ),
      ).toBe(true)
    })

    it('leaves out the line about a listed command', () => {
      expect(systemPromptText()).not.toContain(COMMAND_LINE)
    })
  })

  describe('when search is off and the vault allows commands', () => {
    it('states the search-off rules after the widened reach line', () => {
      expect(
        isBetween(
          withCommands(false),
          'You write to one note at a time',
          SETTINGS_LINK,
          SUMMARY_LINE,
        ),
      ).toBe(true)
    })

    it('says a note a listed command opens needs no search', () => {
      expect(withCommands(false)).toContain(COMMAND_LINE)
    })
  })

  describe('when search is on', () => {
    it('says search is on and an earlier search-off reply is out of date, after the widened reach line', () => {
      expect(
        isBetween(
          withCommands(true),
          'You write to one note at a time',
          'Searching the vault is turned on. Where an earlier reply in this conversation said\nit was off, the user has since turned it on: search as usual.',
          SUMMARY_LINE,
        ),
      ).toBe(true)
    })

    it.each([true, false])(
      'gives no search-off reply, commands allowed: %s',
      (withCommandsAllowed) => {
        const prompt = withCommandsAllowed
          ? withCommands(true)
          : systemPromptText(new AgentsMdChain(), [], [], true)

        expect(prompt).not.toContain(SETTINGS_LINK)
      },
    )
  })
})
