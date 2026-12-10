import { describe, expect, it } from 'vitest'
import { NoteDetails } from '../note-details'
import { Today } from '../../today'
import { SystemPrompt } from '../system-prompt'
import { DateMessage } from '../date-message'
import { NoNoteBoundMessage } from '../no-note-bound-message'
import { NoteContextMessage } from '../note-context-message'
import { SkillSection } from '../system-prompt-sections/skill-section'
import { EarlierTurnsSection } from '../system-prompt-sections/earlier-turns-section'
import { Skill } from '../../../skills'
import { AgentsMdChain, AgentsMdFile } from '../../../agents'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
// Stored rather than rebuilt, so a change to the prompt a vault without commands
// or search sees is deliberate rather than drift. Release 4 moved none of it;
// release 5 adds the heading rule and re-records this. The whole-note write and
// the one-edit-per-step rule re-record it again, and so does the rule against
// ending a turn on a statement of intent, and the rule against repeating a
// refused call. What ambiguity means re-records it again: the bare rule read as
// licence to ask whether to make an edit the instruction had already named. So
// does reading an applied edit back as state that was already there. The rule
// against repeating a call that succeeded re-records it again: a turn sent
// resolve_date four times over, spending a fifth of its budget re-asking a
// question it already had the answer to. Extending that rule to a reworded
// argument re-records it once more: the same turn asked for one day under six
// phrasings, and only two of them were literal repeats. The rule that adding is
// not replacing re-records it again: a turn told to add a bullet under a
// heading replaced the bullet that was there. So does the rule that an edit
// just made is reported in the past tense: a turn answered its own applied
// edit with "I've already converted the line". The rule that a call goes through
// the tool-calling interface re-records it again: a turn wrote grep_notes as text
// twice, and the second, past its one correction, reached the user as the answer.
// The statement of how earlier turns are abridged re-records it again, so a
// model missing a detail looks it up rather than concluding it never looked.
import RELEASE_3_PROMPT from './fixtures/release-3-prompt.txt?raw'

const aNote = (): NoteDetails => new NoteDetails('note.md', '# Budget\n\nbody', { line: 2, ch: 0 })

const aSkill = (name: string, description: string): Skill => ({
  name,
  description,
  path: `0 - Meta/Skills/${name}/SKILL.md`,
})

const aChain = (...files: AgentsMdFile[]) => new AgentsMdChain(files)

// The messages carry the prompt; the assertions are about the text inside them.
const catalogue = [aSkill('tidy-notes', 'Tidies a note.'), aSkill('weekly-review', 'Reviews.')]

const systemPromptText = (...args: Parameters<typeof SystemPrompt.build>) =>
  SystemPrompt.build(...args).content

const noteContextText = (note: NoteDetails, turnNumber?: number) =>
  NoteContextMessage.build(note, turnNumber).content

const unboundContextText = (canRunCommands = false, canSearch = false) =>
  NoNoteBoundMessage.build(canRunCommands, canSearch).content

describe('the prompt messages', () => {
  describe('when a folder holds instructions', () => {
    it('labels the block with the folder when one file applies', () => {
      const chain = aChain(new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.'))

      const prompt = systemPromptText(chain)

      expect(prompt).toContain('Instructions from Journal (AGENTS.md):')
    })

    it('labels the block as the vault root when the file sits there', () => {
      const chain = aChain(new AgentsMdFile('', 'AGENTS.md', 'Use full names.'))

      const prompt = systemPromptText(chain)

      expect(prompt).toContain('Instructions from vault root (AGENTS.md):')
    })

    it('renders the file contents when one file applies', () => {
      const chain = aChain(new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.'))

      const prompt = systemPromptText(chain)

      expect(prompt).toContain('Write in second person.')
    })

    it('states that a later block wins when instructions apply', () => {
      const chain = aChain(new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.'))

      const prompt = systemPromptText(chain)

      expect(prompt).toContain('wins wherever it conflicts with an earlier one')
    })

    it('places the root block before the nearer one when several apply', () => {
      const chain = aChain(
        new AgentsMdFile('', 'AGENTS.md', 'Use full names.'),
        new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.'),
      )

      const prompt = systemPromptText(chain)

      expect(prompt.indexOf('Use full names.')).toBeLessThan(
        prompt.indexOf('Write in second person.'),
      )
    })

    it('places the instructions before the skill catalogue when both apply', () => {
      const chain = aChain(new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.'))

      const prompt = systemPromptText(chain, [], catalogue)

      expect(prompt.indexOf('Instructions from Journal')).toBeLessThan(
        prompt.indexOf('This vault defines the skills listed below'),
      )
    })
  })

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
      const prompt = systemPromptText(aChain(), [], catalogue)

      expect(prompt).toContain('refused until the user picks it')
    })
  })

  describe('when no folder holds instructions', () => {
    it('omits the instructions section when the chain is empty', () => {
      const prompt = systemPromptText()

      expect(prompt).not.toContain('standing instructions below')
    })

    it('produces the same prompt when the chain is omitted entirely', () => {
      const prompt = systemPromptText()

      expect(prompt).toBe(systemPromptText())
    })
  })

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

      expect(prompt).toContain(SkillSection.rules())
    })

    it('omits the note content when the prompt is built', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

      expect(prompt).not.toContain('Note path:')
    })
  })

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
      const prompt = systemPromptText(new AgentsMdChain(), [], catalogue)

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
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain(
        'Search for the note only when no listed command reaches it, then open what you found.',
      )
    })

    it('states the preference identically whichever mode is on, since the mode is not in the prompt', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).not.toContain('confirm')
    })

    it('tells the model to ask only when no command and no search resolves the destination', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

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
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).toContain('Never ask which of several notes the user meant.')
    })

    it('names several matching notes nowhere as a reason to ask, since choosing covers it', () => {
      const prompt = systemPromptText(new AgentsMdChain(), catalogue)

      expect(prompt).not.toContain('when several notes match equally')
    })
  })

  describe('when the vault allows no commands', () => {
    it('omits the command section when the catalogue is empty', () => {
      const prompt = systemPromptText()

      expect(prompt).not.toContain('You can run the Obsidian commands below')
    })

    it('omits the question section when no route exists to exhaust', () => {
      const prompt = systemPromptText()

      expect(prompt).not.toContain('You can ask the user one question')
    })

    it('keeps the question section when search alone is available', () => {
      const prompt = systemPromptText(new AgentsMdChain(), [], [], true)

      expect(prompt).toContain('You can ask the user one question')
    })

    // A refusal reached the user as a paraphrase of an instruction written for
    // the model, so they learnt the request failed rather than that the note in
    // front of them was still writable.
    it('tells the model a turn that edited nothing says what the user can do next', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('stopped you and what the user can do next')
    })

    it('tells the model a scattered edit is one whole-note write', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain(
        'Rewrite the whole\nnote with write_note only when the edit touches several places at once',
      )
    })

    it('no longer asks for a batch of edits applied in order', () => {
      const prompt = systemPromptText()

      expect(prompt).not.toContain(
        'Multi-part instructions become multiple tool calls, applied in order',
      )
    })

    // So a refusal reads as the rule rather than as a fault in the anchor.
    it('says why the one-edit-per-step boundary exists', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('the note is read at the start of each')
    })

    // The reported defect: the model named the skill it needed and said it would
    // load it, which ended the turn on an intention and left the work undone.
    it('tells the model to act rather than describe what it will do', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('never end a turn having only said what you intend to do next')
    })

    it('tells the model a repeated call ends the turn with nothing written', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('Repeating a call that was just refused ends the')
    })

    // An insert after a line that carried no leading newline ran the new item
    // onto the end of the anchor, and cost a second step to repair. The tool
    // splices exactly what it is given, so the separator is the model's.
    it('tells the model an insert carries its own line breaks', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('it carries its own line')
    })

    // One turn sent resolve_date four times, grepped the same tag twice, then
    // re-read two notes it had already read, and ran out on its last step. The
    // rule against re-running a glob covered none of those: it is in the search
    // section, which a vault without search never sees, and it speaks of
    // patterns rather than of calls.
    it('tells the model a call that succeeded has already answered', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('A call that succeeded has answered.')
    })

    // Only two of the six calls were literal repeats. The rest reworded the
    // argument, which the same-arguments rule does not reach.
    it('tells the model a reworded argument asks the same question', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('Rewording the arguments is the same')
    })

    // Told to add a bullet under a heading, a turn called replace_text on the
    // bullet already there and destroyed it. Nothing in the prompt said which
    // tool an instruction to add asks for, and there is no undo tool.
    it('tells the model that adding is not replacing', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('Adding is not replacing.')
    })

    it('tells the model replace_text is for text the user asked to change', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('Use replace_text only where the user asked for existing text')
    })

    // A turn made the edit, read the applied result, and answered "I've already
    // converted the line to a checkbox item". The rule against reporting an
    // applied edit as state you found did not reach it: the turn never claimed
    // it found the change, it claimed it had made it earlier than it had. The
    // history gave it nothing to judge on, being one flat list of messages with
    // no turn boundary in it, so the fix is the two facts rather than the rule:
    // the result names its turn and the note context names the current one.
    it('tells the model an applied result names the turn it was made in', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('Each applied result names the turn it was made in')
    })

    it('tells the model to report an edit from the turn it is in in the past tense', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('report it in the past tense')
    })

    it('tells the model a tool call written as text never runs', () => {
      const prompt = systemPromptText()

      expect(prompt).toContain('Every tool call goes through the tool-calling interface.')
    })

    it('states how earlier turns are abridged once, after the dictation rules and above the vault', () => {
      const prompt = systemPromptText(
        aChain(new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.')),
      )

      const at = (text: string) => prompt.indexOf(text)
      expect([
        prompt.split(EarlierTurnsSection.build()).length - 1,
        at('Content goes at the cursor') < at(EarlierTurnsSection.build()),
        at(EarlierTurnsSection.build()) < at('Write in second person.'),
      ]).toEqual([1, true, true])
    })

    it('produces the release 3 prompt when commands and search are absent', () => {
      const prompt = systemPromptText()

      expect(prompt).toBe(RELEASE_3_PROMPT)
    })
  })

  describe('when search is enabled', () => {
    const withSearch = () => systemPromptText(new AgentsMdChain(), [], [], true)

    it('states that a search never changes the edited note when search is enabled', () => {
      expect(withSearch()).toContain('Searching never changes')
    })

    it('tells the model to run several searches as several tool calls in one step', () => {
      expect(withSearch()).toContain('make them as several tool calls in one step')
    })

    it('states that an empty search is reported rather than answered', () => {
      expect(withSearch()).toContain('When a search finds nothing, say so.')
    })

    it('tells the model to list the tags before suggesting one', () => {
      expect(withSearch()).toContain("List the vault's tags with list_tags before suggesting")
    })

    describe('the grepping rule', () => {
      it("tells the model to read the tags a grep's result ends with", () => {
        expect(withSearch()).toContain(
          "A grep result ends with the vault's tags its pattern matched, under matching",
        )
      })

      it('no longer asks for list_tags before the first topic grep', () => {
        expect(withSearch()).not.toContain('Before the first grep for a topic in a turn')
      })

      it('asks for sort note_name_date on a question about the last time', () => {
        expect(withSearch()).toContain('is one grep with sort note_name_date')
      })

      it("requires exclude_path_pattern on every grep for a question about the user's own life", () => {
        expect(withSearch()).toContain(
          "Every grep for a question about the user's own life, the first included, sends\n  exclude_path_pattern.",
        )
      })

      it('tells it to grep again without the exclusion before reporting a topic absent', () => {
        expect(withSearch()).toContain('grep once more without it before')
      })

      it('tells it to add a branch as its prefix, without the #', () => {
        expect(withSearch()).toContain('each without its #')
        expect(withSearch()).toContain('health/, rather than each tag under it')
      })

      it('tells it to grep the whole span in one call for the word and its synonyms', () => {
        expect(withSearch()).toContain('challeng|hard|difficult|struggl|tough')
      })

      it('tells it to answer from that grep rather than read the span to make sure of it', () => {
        expect(withSearch()).toContain('the rest of the span to make sure of it')
      })

      it('still sends a question no word stands for to read the notes, listed by a span grep', () => {
        expect(withSearch()).toContain(
          "list the span's notes with a paths_only grep for . with from and\n  to, and read them with read_note",
        )
      })

      it('sends a judgement question to a reflection tag, kept out of a word alternation', () => {
        expect(withSearch()).toContain("Never add it to a word's alternation")
      })

      it("says a tag's grep returns the lines carrying tags beneath it", () => {
        expect(withSearch()).toContain(
          'A grep for a tag already returns every line carrying a tag beneath it',
        )
      })

      it('says never to grep a tag beneath one already grepped over the same span', () => {
        expect(withSearch()).toContain(
          'Never grep a tag beneath one you already grepped over the same\n  span',
        )
      })

      it("keeps a reflection tag out of the word alternation's matching-tags rule", () => {
        expect(withSearch()).toContain(
          "any tag a grep's matching tags showed you other\n  than a reflection tag, which keeps a grep of its own",
        )
      })

      it('scopes answering from the grep to a question a word answers', () => {
        expect(withSearch()).toContain(
          '- For a question a word answers, answer from what its grep found with',
        )
      })

      it('sends a list-and-read only where the vault has no reflection tag', () => {
        expect(withSearch()).toContain(
          'Where the vault has no reflection tag for the rule below to use,',
        )
      })

      it('asks a judgement question for the tag grep and a word grep in the same step', () => {
        expect(withSearch()).toContain(
          'In the same step, grep the\n  span once more for one alternation of the words such a line would use',
        )
      })

      it('reads every note in one read_note call under 30, and answers from excerpts at 30 or more', () => {
        expect(withSearch()).toContain(
          'they returned fewer than 30 notes between them, read every one in a single\n' +
            '  read_note call with paths, then answer from the notes rather than the\n' +
            '  excerpts. Where they returned 30 or more, answer from the excerpts.',
        )
      })

      it('reads in full a row with matches outside its excerpt', () => {
        expect(withSearch()).toContain(
          'A row reading (3 matches, 2 outside the excerpt) holds more than its excerpt\n' +
            '  shows. Read such a note in full before judging what it says.',
        )
      })

      it('ends a judgement answer on the count of notes neither grep returned', () => {
        expect(withSearch()).toContain(
          '10 of the 24 notes matched neither search and were not read.',
        )
      })
    })

    describe('the answer rules', () => {
      it('speak to the user as you and to others by name', () => {
        expect(withSearch()).toContain(
          'Speak to the user as you, and to the people in their notes by name',
        )
      })

      it("keep a note's own voice in text written into it", () => {
        expect(withSearch()).toContain(
          'text\nyou write into a note keeps the voice the note is written in.',
        )
      })
    })

    it("tells the model to suggest only tags the list or a grep's matching tags returned", () => {
      expect(withSearch()).toContain(
        "only tags that call or a grep's matching tags returned this turn",
      )
    })

    it('states the order to try when search is enabled', () => {
      expect(withSearch()).toContain('Reach a note in this order:')
    })

    it('tells the model to glob before guessing a title, with no date in the rule', () => {
      expect(withSearch()).toContain(
        'Never spell out a title you have not seen. Once a glob has returned notes,\n' +
          '  their names are the vault format',
      )
    })

    // Two rounds of prompt failed on this arithmetic, so the rule names the
    // tool rather than telling the model how to do the sum.
    it('sends a date the user spoke to resolve_date rather than working it out', () => {
      expect(withSearch()).toContain(
        'Never work out a date yourself. When the user names a day or a span in words',
      )
    })

    it('mentions search_vault nowhere, since it no longer exists', () => {
      expect(withSearch()).not.toContain('search_vault')
    })

    it('states choosing in the order to try, between grepping and opening', () => {
      expect(withSearch()).toContain('offer what you found with choose_note; open what the user')
    })

    it('tells the model one candidate is still the user to offer', () => {
      expect(withSearch()).toContain('Offer even a single candidate:')
    })

    it('tells the model to open no note the user has not picked', () => {
      expect(withSearch()).toContain('Never open a note the user has not picked.')
    })

    it('tells the model to ask what they meant only after a shortlist is declined', () => {
      expect(withSearch()).toContain(
        'Only after the user declines every note you offered, ask what they meant',
      )
    })

    // The decline rule once ended "searching again spends the turn", unbound to
    // the decline. Read as a standing rule, it told the model searching was
    // costly and it asked rather than searched.
    it('never calls searching a cost, so the model does not ask rather than search', () => {
      expect(withSearch()).not.toContain('spends the turn')
    })

    it('tells the model to search before asking where a note is', () => {
      expect(withSearch()).toContain('Search before you ask.')
    })

    // The model was refused an unchosen open, then asked the user in prose for
    // permission they had already given by asking. The refusal names the tool;
    // the prompt has to say that asking is not the alternative.
    it('tells the model to call choose_note when an open is refused as unchosen', () => {
      expect(withSearch()).toContain('Call choose_note with that path and')
    })

    it('tells the model a refused open is not a request for permission', () => {
      expect(withSearch()).toContain('not telling you to ask the user in prose')
    })

    // Week-* matched nothing, because a glob matches notes and Week-35 is a
    // folder. The rule that produced it said only "ends in *".
    it('tells the model its first glob ends in a slash-star, not a partial name', () => {
      expect(withSearch()).toContain(
        'A glob matches notes, never folders. Listing a folder ends in /*.',
      )
    })

    // An answer came back naming its notes as bare dates in brackets, which no
    // reader can click. The inline link is the only place an answer says where
    // a claim came from, so the rule names the forms that are not one.
    it('tells the model a note named in any other form is uncited', () => {
      expect(withSearch()).toContain('A claim naming a note in\nany other form is uncited')
    })

    // The citing rules sat under answer_from_search, so a turn that grepped and
    // then answered in its closing reply cited nothing: it named six notes as
    // bare dates and left the reader no link to any of them.
    it('tells the model the citing rules hold for a reply as well as the tool', () => {
      expect(withSearch()).toContain('The citation rules below hold for every answer drawn from a')
    })

    it('tells the model the sources argument is not shown beside the answer', () => {
      expect(withSearch()).toContain('it is not shown beside the answer')
    })

    // The same answer ran its themes together as bold-dash paragraphs, which
    // reads as one block rather than as a theme the user can scan to.
    it('tells the model to write a multi-theme answer as a bullet list', () => {
      expect(withSearch()).toContain('bullet list, one bullet per')
    })

    // Without a bound, a lead-in grows into the reasoning the answer is
    // already told to leave out.
    it('tells the model the lead-in is one sentence naming what the answer covers', () => {
      expect(withSearch()).toContain('one sentence saying what the answer covers')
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

    const withCommands = () =>
      systemPromptText(new AgentsMdChain(), [
        new AllowedObsidianCommand('daily-notes:goto-today', 'Open todays daily note'),
      ])

    it('tells the model never to ask permission for what the user already asked for', () => {
      expect(withCommands()).toContain(
        'Never ask permission to do what the user already asked for.',
      )
    })

    it('tells the model choose_note is the check, not a question written in prose', () => {
      expect(withCommands()).toContain('it is not a question you write in prose')
    })

    it('mentions the retired confirmation nowhere, since that mechanism is gone', () => {
      expect(systemPromptText(new AgentsMdChain(), [], [], true)).not.toContain('confirm')
    })
  })

  describe('when search is disabled', () => {
    it('omits the search section when search is disabled', () => {
      const prompt = systemPromptText()

      expect(prompt).not.toContain('Reach a note in this order:')
    })

    // The tagging rules sit inside the search section, so a vault with search
    // off is told nothing about a tool it is not offered.
    it('says nothing about tags', () => {
      expect(systemPromptText()).not.toContain('list_tags')
    })
  })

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
