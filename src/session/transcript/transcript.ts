import { ChatMessage } from '../../model/providers/models/chat-message'
import { PanelItem } from '../models/panel-state'
import { LoadedSkills } from './document/loaded-skills'
import { TranscriptEntryLines } from './document/transcript-entry-lines'
import { TranscriptSource } from './models/transcript-source'
import { TranscriptTurn } from './models/transcript-turn'
import { TranscriptAppendix } from './document/transcript-appendix'
import { TranscriptMetadata } from './document/transcript-metadata'
import { TranscriptTurnSection } from './document/turn/transcript-turn-section'

// The session as Markdown: panel entries, recorded steps and settings in, one
// string out. Pure, with no clipboard and no Preact, so the format is testable
// without a DOM or a model.
export class Transcript {
  static build(source: TranscriptSource): string {
    const skills = Transcript.skillsLoadedIn(source.chatHistory)
    const sections = new TranscriptTurnSection(
      source,
      TranscriptTurn.allProgressLines(source.entries),
      skills,
    )
    return [
      '# Tyto session transcript',
      '',
      ...TranscriptMetadata.build(source),
      '',
      ...Transcript.buildBeforeFirstTurn(source.entries),
      ...TranscriptTurn.split(source.entries).flatMap((turn) => sections.build(turn)),
      ...TranscriptAppendix.build(source.record.parts, skills),
    ]
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .concat('\n')
  }

  // A session restored before the user spoke shows entries no turn owns. They
  // open the document rather than being dropped, since the panel shows them and
  // the transcript is what the panel showed.
  private static buildBeforeFirstTurn(entries: readonly PanelItem[]): string[] {
    const before = TranscriptTurn.before(entries)
    if (before.length === 0) return []
    return ['## Before the first turn', '', ...before.flatMap(TranscriptEntryLines.of), '']
  }

  // Walked once over the whole history rather than per turn: a skill loaded in
  // turn one is still in the conversation when turn three cites it.
  private static skillsLoadedIn(history: readonly ChatMessage[]): LoadedSkills {
    const skills = new LoadedSkills()
    skills.record(
      history.flatMap((message) => message.toolCalls),
      history.filter((message) => message.isToolResult()),
    )
    return skills
  }
}
