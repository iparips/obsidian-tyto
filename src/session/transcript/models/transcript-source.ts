import { ChatMessage } from '../../../model/providers/models/chat-message'
import { PanelItem } from '../../models/panel-state'
import { TytoSettings } from '../../../settings'
import { RecordedEnding } from './record/recorded-ending'
import { RecordedTurnStep } from './record/recorded-turn-step'
import { TranscriptPart } from './record/transcript-part'

// Where the transcript is copied from and when, so the document is a pure
// function of its inputs and the clock is the caller's problem.
export interface TranscriptSession {
  copiedAt: Date
  pluginVersion: string
  notePath: string | null
}

// Everything one transcript is made of, gathered where the panel and the store
// sit side by side. A value, so the document takes one argument rather than
// six every caller keeps in order.
export class TranscriptSource {
  constructor(
    readonly session: TranscriptSession,
    readonly settings: TytoSettings,
    readonly entries: readonly PanelItem[],
    readonly chatHistory: readonly ChatMessage[],
    readonly steps: readonly RecordedTurnStep[],
    readonly endings: readonly RecordedEnding[],
    readonly parts: readonly TranscriptPart[],
  ) {}

  stepsOfTurn(turn: number): readonly RecordedTurnStep[] {
    return this.steps.filter((step) => step.turn === turn)
  }

  endingOfTurn(turn: number): RecordedEnding | null {
    return this.endings.find((ending) => ending.turn === turn) ?? null
  }
}
