import { describe, expect, it } from 'vitest'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import { AgentsMdChain } from '../../../agents'
import { systemPromptText } from '../../../testUtils/model/system-prompt-texts'

describe('the prompt messages', () => {
  describe('when the model reports on its work', () => {
    it('forbids claiming an edit that no tool call made when the prompt is built', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('Only claim an edit you actually made')
    })

    it('states the single-note limit and the absent undo when the prompt is built', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('no undo tool')
    })
  })

  describe('when the note holds checkboxes', () => {
    it('states that checking an item is an edit when the prompt is built', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('- [x]')
    })

    it('states that plain bullets are left alone when the prompt is built', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('plain bullets')
    })
  })

  describe('when the model might ask instead of acting', () => {
    // A turn globbed Week-*/Week-*.md, then walked archived week folders and
    // asked the user which week held a date it had already resolved.
    it('tells the model to glob for the file once it knows the name', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'Name the file, not the folder, once you have seen how this vault writes it.',
      )
    })

    // The turn that guessed **/*04-09* for a 09-04 vault matched one archived
    // note from another quarter, which read as success.
    it('tells the model a hit on a guessed name is a guess that landed', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'A match is not the note.',
      )
    })

    it('tells the model never to send the same pattern twice', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'Never send the same pattern twice.',
      )
    })

    // resolve_date returns the week the note sits in, so the folder is listable
    // without spelling a date order the vault may not use.
    it('tells the model to search a span with one grep_notes call with from and to', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'A span is one grep_notes call with from and to',
      )
    })

    it('tells the model to send no path_pattern for the folders of a span', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'send no path_pattern for the folders and no second grep per folder',
      )
    })

    it('keeps the week-folder listing only for a vault that dates no notes', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'Where grep_notes refuses from and to because the vault dates no notes, list\n' +
          '  the folder of the week resolve_date named',
      )
    })

    it('tells the model never to ask which folder or week a note is in', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'which folder holds it, or',
      )
    })

    // A budget says how many calls are left; a stop condition says what to do
    // with the note already in hand. The reported turn globbed three more times
    // after the fourth call had returned the right note.
    it('tells the model a glob that found notes ends the search', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'A glob that returned notes has answered the question. Offer what it found',
      )
    })

    it('holds a later glob to a format a listing already returned', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'their names are the vault format',
      )
    })

    it('tells the model a glob matches notes rather than folders', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).toContain(
        'A glob matches notes, never folders.',
      )
    })

    const withCommands = (searchEnabled = false) =>
      systemPromptText(
        new AgentsMdChain(),
        [new AllowedObsidianCommand('daily-notes:goto-today', 'Open todays daily note')],
        [],
        searchEnabled,
      )

    it('tells the model never to ask permission for what the user already asked for', () => {
      expect(withCommands()).toContain(
        'Never ask permission to do what the user already asked for.',
      )
    })

    it('tells the model choose_note is the check, not a question written in prose', () => {
      expect(withCommands(true)).toContain('it is not a question you write in prose')
    })

    it('mentions the retired confirmation nowhere, since that mechanism is gone', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).not.toContain('confirm')
    })
  })
})
