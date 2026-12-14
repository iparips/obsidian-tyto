import { describe, expect, it } from 'vitest'
import { Today } from '../../today'
import { DateMessage } from '../date-message'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import { AgentsMdChain } from '../../../agents'
import {
  aNote,
  aSkill,
  systemPromptText,
  noteContextText,
  unboundContextText,
} from '../../../testUtils/model/system-prompt-texts'

describe('the prompt messages', () => {
  describe('when the final context carries a note', () => {
    it('names the note path when the final context carries a note', () => {
      expect(noteContextText(aNote())).toContain('Note path: note.md')
    })

    it('names the cursor line when the final context carries a note', () => {
      expect(noteContextText(aNote())).toContain('Cursor line: 2')
    })

    it('carries the note content when the final context carries a note', () => {
      expect(noteContextText(aNote())).toContain('# Budget')
    })

    it('states that it supersedes earlier copies when the final context carries a note', () => {
      expect(noteContextText(aNote())).toContain('supersedes any')
    })

    // The one message rebuilt on every call, so the turn it names is the turn
    // the model is in. The history holds no copy of it to go stale, which is
    // what lets an applied result carry a fixed turn number and still be read
    // as recency: the two numbers are compared, and neither can drift.
    it('names the turn the model is in when the final context carries a note', () => {
      expect(noteContextText(aNote(), 3)).toContain('This is turn 3.')
    })

    it('keeps the note out of the standing rules when both are built', () => {
      expect(systemPromptText()).not.toContain('Note path:')
    })
  })

  describe('when the session is unbound', () => {
    it('states that no note is open when the session is unbound', () => {
      expect(unboundContextText()).toContain('No note is open')
    })

    it('says the other tools still work when the session is unbound', () => {
      expect(unboundContextText()).toContain('Every tool but the editing ones still works')
    })

    describe('when nothing reaches a note', () => {
      it('asks the user to open a note when neither route exists', () => {
        expect(unboundContextText()).toContain('ask them to open one')
      })

      it('tells the model not to call an editing tool when neither route exists', () => {
        expect(unboundContextText()).toContain('rather than calling an editing tool')
      })
    })

    describe('when a command reaches a note', () => {
      it('runs the command that opens the note when a command is allowed', () => {
        expect(unboundContextText(true)).toContain('run the command that opens the note they named')
      })

      it('does not tell the model to ask first when a command is allowed', () => {
        expect(unboundContextText(true)).not.toContain('rather than calling an editing tool')
      })
    })

    // The reported gap: a vault with search and no commands can still reach a
    // note, and was told to ask the user instead.
    describe('when only search reaches a note', () => {
      it('searches for the note when search is the only route', () => {
        expect(unboundContextText(false, true)).toContain('search for it and open what they choose')
      })

      it('does not tell the model to ask first when search is the only route', () => {
        expect(unboundContextText(false, true)).not.toContain('rather than calling an editing tool')
      })

      it('names no command when none is allowed', () => {
        expect(unboundContextText(false, true)).not.toContain('run the command')
      })
    })

    describe('when both routes reach a note', () => {
      it('offers both routes when commands and search are available', () => {
        expect(unboundContextText(true, true)).toContain(
          'run the command that opens the note they named, or search for it',
        )
      })

      it('asks only as a last resort when a route exists', () => {
        expect(unboundContextText(true, true)).toContain('Only ask them to open a note when')
      })
    })

    it('says the session binds to the first note that opens when it is unbound', () => {
      expect(unboundContextText()).toContain('binds to the first note that opens')
    })

    it('names no note when the session is unbound', () => {
      expect(unboundContextText()).not.toContain('Note path:')
    })

    it('leaves the standing rules unchanged when the session is unbound', () => {
      expect(systemPromptText()).not.toContain('No note is open')
    })
  })

  describe('when a tool can reach beyond the open note', () => {
    const catalogue = [new AllowedObsidianCommand('daily-notes:goto-today', 'Open today')]

    it('does not claim other files are unreachable when a command is allowed', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).not.toContain('You cannot read or write any file other than this note')
    })

    it('does not claim other files are unreachable when search is enabled', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], [], true)

      expect(prompt).not.toContain('You cannot read or write any file other than this note')
    })

    it('says a command can open another note when one is allowed', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('open another note by running one of the commands listed below')
    })

    it('says search can read other notes when search is enabled', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], [], true)

      expect(prompt).toContain('read other notes by searching the vault')
    })

    it('names both reaches when commands and search are both available', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue, [], true)

      expect(prompt).toContain('open another note')
      expect(prompt).toContain('read other notes')
    })

    it('keeps the no-undo warning when the reach widens', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue, [], true)

      expect(prompt).toContain('no undo tool')
    })

    const vaultSkills = [aSkill('todo', 'Manages todo.md files.')]

    // What reaches another note is the tool list, so the text says what to do
    // rather than what is possible, and says the same whatever the vault allows.
    it('tells a skill to open the note it names, whatever the vault allows', () => {
      const withCommands = systemPromptText(new AgentsMdChain(), catalogue, vaultSkills)
      const withNeither = systemPromptText(new AgentsMdChain(), [], vaultSkills)

      expect(withCommands).toContain('open it before editing')
      expect(withNeither).toContain('open it before editing')
    })

    it('tells a skill to make no partial edit when nothing reaches the note', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], vaultSkills)

      expect(prompt).toContain('name the skill, say so, and make no')
      expect(prompt).toContain('partial edit')
    })
  })

  describe('when the prompt states what day it is', () => {
    const THURSDAY = new Today(new Date(2026, 8, 3))

    it('names today whether or not a note is open', () => {
      const snapshot = DateMessage.build(THURSDAY)

      expect(snapshot.content).toContain('Today is 2026-09-03 (Thursday)')
    })

    // The vault's folders are week numbers, so the model is told the current
    // one rather than deriving it from the date.
    it('names the week and the day it began, so neither is derived', () => {
      const snapshot = DateMessage.build(THURSDAY)

      expect(snapshot.content).toContain(
        'Today is 2026-09-03 (Thursday), in week 36, which began Monday 2026-08-31.',
      )
    })

    it('tells the model not to resolve a date against a note name', () => {
      const snapshot = DateMessage.build(THURSDAY)

      expect(snapshot.content).toContain(
        'A note named for a date is not\nevidence of what today is.',
      )
    })

    it('names no note, since the note travels in its own message', () => {
      const snapshot = DateMessage.build(THURSDAY)

      expect(snapshot.content).not.toContain('Note path:')
    })
  })
})
