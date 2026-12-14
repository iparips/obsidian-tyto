import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { TurnBudget } from '../../../../model'
import { PartName, StepCharge } from '../../../../engine'
import { TranscriptPart } from './transcript-part'
import { StepRange } from './step-range'
import { ProviderCall } from './provider-call'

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
