import { ChatMessage } from '../../../model/providers/models/chat-message'
import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'
import { TurnBudget } from '../../../model/turn-budget'
import { TokenUsage } from '../../../model/providers/models/token-usage'
import { NoChunkArrived, StreamTiming } from '../../../model/providers/models/stream-timing'

// One of the four things a model call is made of. The history is not one: it is
// already in SessionRepository, and a step cites the slice it was sent.
export type PartName = 'systemPrompt' | 'dateMessage' | 'sessionTarget'

// A part's text, kept once and cited from every step that sent it. Versions run
// from 1 per part, so a step cites "system prompt v2" rather than an offset.
export class TranscriptPart {
  constructor(
    readonly name: PartName,
    readonly version: number,
    readonly text: string,
  ) {}
}

// Half-open at the top while the step is still the last one recorded: an index
// range into the panel's steps, closed by the next recording or the turn's end.
// A range rather than a count, because a count only means anything while this
// process is publishing.
export class StepRange {
  constructor(
    readonly first: number,
    readonly last: number,
  ) {}

  isEmpty(): boolean {
    return this.last < this.first
  }

  extendedTo(index: number): StepRange {
    return new StepRange(this.first, index)
  }
}

// What one turn step drew of the turn's allowance. The three travel together so
// they cannot be recorded apart and disagree: charged carries the half a batch
// draws, where usedAfter is rounded as the counter rounds it.
export class StepCharge {
  constructor(
    readonly charged: number,
    readonly usedAfter: number,
    readonly budget: number,
  ) {}
}

// How long the step's provider call ran, and what it was charged in tokens.
export class ProviderCall {
  constructor(
    readonly durationMs: number,
    readonly usage: TokenUsage | null,
    // Defaulted so a call that never streamed reads as one whose chunks never came.
    readonly streamTiming: StreamTiming = new NoChunkArrived(),
  ) {}

  getFirstAnswerMs(): number | null {
    return this.streamTiming.kind === 'answer' ? this.streamTiming.firstAnswerMs : null
  }

  // Over the time from the first token, thinking included, since completion
  // tokens count the thinking too. Null over a zero interval, which a buffered body gives.
  getOutputTokensPerSecond(): number | null {
    if (this.usage === null || this.streamTiming.kind === 'noChunk') return null
    const intervalMs = this.streamTiming.lastChunkMs - this.streamTiming.firstTokenMs
    if (intervalMs <= 0) return null
    return this.usage.completion / (intervalMs / 1000)
  }
}

// What one pass of the turn loop sent and owns: the parts it cited by version,
// the slice of chat history it carried, and the progress lines running its tool
// calls produced.
export class RecordedTurnStep {
  constructor(
    readonly turn: number,
    readonly step: number,
    readonly parts: readonly TranscriptPart[],
    readonly history: StepRange,
    readonly progressLines: StepRange,
    // Null until the step is charged: a step whose provider call failed never
    // reaches the counter.
    readonly charge: StepCharge | null = null,
    // What the step's request told the model of its allowance. A value rather
    // than a versioned part, since the count changes every step.
    readonly budget: TurnBudget | null = null,
    // Null until the provider call ends, whatever it returned.
    readonly providerCall: ProviderCall | null = null,
    // What this request sent before the current turn. Null where it sent them as stored.
    readonly earlierTurnsSent: readonly ChatMessage[] | null = null,
  ) {}

  withProgressLines(progressLines: StepRange): RecordedTurnStep {
    return new RecordedTurnStep(
      this.turn,
      this.step,
      this.parts,
      this.history,
      progressLines,
      this.charge,
      this.budget,
      this.providerCall,
      this.earlierTurnsSent,
    )
  }

  withCharge(charge: StepCharge): RecordedTurnStep {
    return new RecordedTurnStep(
      this.turn,
      this.step,
      this.parts,
      this.history,
      this.progressLines,
      charge,
      this.budget,
      this.providerCall,
      this.earlierTurnsSent,
    )
  }

  withProviderCall(providerCall: ProviderCall): RecordedTurnStep {
    return new RecordedTurnStep(
      this.turn,
      this.step,
      this.parts,
      this.history,
      this.progressLines,
      this.charge,
      this.budget,
      providerCall,
      this.earlierTurnsSent,
    )
  }

  partNamed(name: PartName): TranscriptPart | null {
    return this.parts.find((part) => part.name === name) ?? null
  }
}

// How a turn ended, and the step the harness decided it at. Both are needed:
// the same ending at step 1 and at step 20 are different failures.
export class RecordedEnding {
  constructor(
    readonly turn: number,
    readonly kind: TurnEndingKind,
    readonly step: number,
  ) {}
}
