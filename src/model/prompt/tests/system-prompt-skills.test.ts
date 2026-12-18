import { describe, expect, it } from 'vitest'
import { AgentsMdChain } from '../../../agents'
import { aChain, catalogue, systemPromptText } from '../../../testUtils/model/system-prompt-texts'

describe('the prompt messages', () => {
  // A refused declaration told the model to "load shopping-list", which it read
  // as prose and answered by retrying the same call until the turn was spent.
  describe('when the vault defines skills', () => {
    it('names load_skill as the way out of a refused declaration', () => {
      const prompt = systemPromptText(aChain(), [], catalogue)

      expect(prompt).toContain('Call load_skill with it')
    })

    it('says retrying the refused call first is refused again', () => {
      const prompt = systemPromptText(aChain(), [], catalogue)

      expect(prompt).toContain('retrying that call first is refused again')
    })

    // A session loaded the skill, never remade the refused run_command, and
    // edited the note it was already bound to. The write looked like a success
    // and landed in the wrong note.
    it('says the refused call must be remade before anything else', () => {
      const prompt = systemPromptText(aChain(), [], catalogue)

      expect(prompt).toContain('make it again')
    })

    it('names where an edit lands when the refused command opened no note', () => {
      const prompt = systemPromptText(aChain(), [], catalogue)

      expect(prompt).toContain('whatever note the session was already on')
    })

    // The command sections already said to prefer a command, and a model
    // reasoning about which skill applied globbed a path a command reached.
    // This says it where that reasoning happens.
    it('says to reach a skill note by command before searching for it', () => {
      const prompt = systemPromptText(aChain(), [], catalogue)

      expect(prompt).toContain('Reach it with a listed command where one')
    })

    // The reason a command is preferred, rather than the instruction alone: a
    // searched path is refused until the user picks it, so searching for a note
    // a command reaches spends the user's consent on a note they named.
    it('says a command opens the note where a searched path needs the user', () => {
      const prompt = systemPromptText(aChain(), [], catalogue, true)

      expect(prompt).toContain('refused until the user picks it')
    })
  })

  describe('when the vault defines skills', () => {
    it('tells the model to load a skill before following it when skills exist', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('Call load_skill')
    })

    // A command opened the right note, so the edit looked like success and the
    // skill's own steps were skipped without anything saying so.
    it('tells the model a tool declaring applicable_skills is refused without it', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('declares applicable_skills is refused without it')
    })

    // The rule said every call reaching the vault, where only eight schemas
    // declare the argument. A turn spent a whole step reasoning about where to
    // put it on resolve_date, which does not take it.
    it('tells the model the tools that do not declare it neither need nor take it', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('the rest\nneither need it nor take it')
    })

    // A turn globbed a guessed date order five times, then loaded the journal
    // skill that held the vault's filename format and got it right first try.
    it('says a search run before the skill is loaded is built on a guess', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue, true)

      expect(prompt).toContain('search you run before loading it is a search built on a guess')
    })

    it('says an empty list is the answer when no skill fits, so the model is never stuck', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('An empty list says none covers it')
    })

    // The refusal names what to load, so the model does not answer it by
    // retrying the same call.
    it('says a named skill must be read first and the refusal says which', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('must be read first, and the refusal says which to load')
    })

    it('says the model decides which skill applies, not the harness', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('You decide which applies')
    })

    it('tells the model the summary says when a skill applies, not how to do it', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('never how to carry it out')
    })

    // A skill saying "MUST load before editing any file under the journal root"
    // was declined as "no skill for opening a dated note", for a note under
    // that root.
    it('tells the model a MUST-load skill is not a judgement call', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('is not a judgement call')
    })

    it('tells the model the note it is about to edit can be the match', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('whatever words the user used')
    })

    it('tells the model to write under a heading the note already has', () => {
      expect(systemPromptText()).toContain('Write under a heading the note already has')
    })

    it('tells the model loose wording still names the same section', () => {
      expect(systemPromptText()).toContain('do not make it a different section')
    })

    it('tells the model that reaching the note is not doing the work', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).toContain('Reaching the right note is not the same as doing the work.')
    })
  })
})
