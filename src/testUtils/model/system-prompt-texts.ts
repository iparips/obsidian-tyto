import { NoteDetails } from '../../model/prompt/note-details'
import { SystemPrompt } from '../../model/prompt/system-prompt'
import { NoNoteBoundMessage } from '../../model/prompt/no-note-bound-message'
import { NoteContextMessage } from '../../model/prompt/note-context-message'
import { Skill } from '../../skills'
import { AgentsMdChain, AgentsMdFile } from '../../agents'

export const aNote = (): NoteDetails =>
  new NoteDetails('note.md', '# Budget\n\nbody', { line: 2, ch: 0 })

export const aSkill = (name: string, description: string): Skill => ({
  name,
  description,
  path: `0 - Meta/Skills/${name}/SKILL.md`,
})

export const aChain = (...files: AgentsMdFile[]) => new AgentsMdChain(files)

// The messages carry the prompt; the assertions are about the text inside them.
export const catalogue = [
  aSkill('tidy-notes', 'Tidies a note.'),
  aSkill('weekly-review', 'Reviews.'),
]

export const systemPromptText = (...args: Parameters<typeof SystemPrompt.build>) =>
  SystemPrompt.build(...args).content

export const noteContextText = (note: NoteDetails, turnNumber?: number) =>
  NoteContextMessage.build(note, turnNumber).content

export const unboundContextText = (canRunCommands = false, canSearch = false) =>
  NoNoteBoundMessage.build(canRunCommands, canSearch).content

export const withSearch = () => systemPromptText(new AgentsMdChain(), [], [], true)
