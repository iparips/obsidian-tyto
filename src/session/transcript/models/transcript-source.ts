import { ChatMessage } from '../../../model/providers/models/chat-message'
import { PanelItem } from '../../models/panel-state'
import { TytoSettings } from '../../../settings'
import { TranscriptRecord } from './record/transcript-record'

// Where the transcript is copied from and when, so the document is a pure
// function of its inputs and the clock is the caller's problem.
export interface TranscriptSession {
  copiedAt: Date
  pluginVersion: string
  notePath: string | null
  settings: TytoSettings
}

// Everything one transcript is made of, gathered where the panel and the store
// sit side by side. A value, so the document takes one argument rather than
// six every caller keeps in order.
export class TranscriptSource {
  constructor(
    readonly session: TranscriptSession,
    readonly entries: readonly PanelItem[],
    readonly chatHistory: readonly ChatMessage[],
    readonly record: TranscriptRecord,
  ) {}
}
