import { describe, expect, it } from 'vitest'
import { SystemPrompt } from '../system-prompt'
import { AgentsMdChain, AgentsMdFile } from '../../../agents'
import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
// Recorded with every section on, so the search, skill and command text, which
// the release 3 prompt never holds, is guarded byte for byte too.
import EVERY_SECTION_PROMPT from './fixtures/every-section-prompt.txt?raw'

describe('the prompt messages', () => {
  describe('when every section is on', () => {
    it('produces the every-section prompt', () => {
      const prompt = SystemPrompt.build(
        new AgentsMdChain([new AgentsMdFile('Journal', 'AGENTS.md', 'Write in second person.')]),
        [
          new AllowedObsidianCommand('daily-notes:goto-today', 'Open todays daily note'),
          new AllowedObsidianCommand('shopping:add', 'Add to shopping list'),
        ],
        [
          {
            name: 'tidy-notes',
            description: 'Tidies a note.',
            path: '0 - Meta/Skills/tidy-notes/SKILL.md',
          },
          {
            name: 'weekly-review',
            description: 'Reviews.',
            path: '0 - Meta/Skills/weekly-review/SKILL.md',
          },
        ],
        true,
      ).content

      expect(prompt).toBe(EVERY_SECTION_PROMPT)
    })
  })
})
