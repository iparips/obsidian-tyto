import { describe, expect, it } from 'vitest'
import { AgentsMdFile } from '../../../agents'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import { aChain, catalogue, systemPromptText } from '../../../testUtils/model/system-prompt-texts'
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
// Saying search is off re-records it again: a vault with search off now tells
// the model so, and gives it the reply that links to the setting.
import RELEASE_3_PROMPT from './fixtures/release-3-prompt.txt?raw'
// Recorded with every section on, so the search, skill and command text, which
// the release 3 prompt never holds, is guarded byte for byte too. Re-recorded
// when search began stating it is on, so a search-off reply earlier in the
// session does not hold the model back.
import EVERY_SECTION_PROMPT from './fixtures/every-section-prompt.txt?raw'

describe('the prompt messages', () => {
  describe('when every section is on', () => {
    it('produces the every-section prompt', () => {
      const prompt = systemPromptText(
        aChain(new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.')),
        [
          new AllowedObsidianCommand('daily-notes:goto-today', 'Open todays daily note'),
          new AllowedObsidianCommand('shopping:add', 'Add to shopping list'),
        ],
        catalogue,
        true,
      )

      expect(prompt).toBe(EVERY_SECTION_PROMPT)
    })
  })

  describe('when the vault allows no commands', () => {
    it('produces the release 3 prompt when commands and search are absent', () => {
      const prompt = systemPromptText()

      expect(prompt).toBe(RELEASE_3_PROMPT)
    })
  })
})
