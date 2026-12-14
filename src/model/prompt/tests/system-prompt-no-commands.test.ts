import { describe, expect, it } from 'vitest'
import { EarlierTurnsSection } from '../system-prompt-sections/earlier-turns-section'
import { AgentsMdChain, AgentsMdFile } from '../../../agents'
import { aChain, systemPromptText } from '../../../testUtils/model/system-prompt-texts'

describe('the prompt messages', () => {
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
  })
})
