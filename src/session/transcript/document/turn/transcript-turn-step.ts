import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { ProgressLine } from '../../../models/panel-state'
import { LoadedSkills } from '../loaded-skills'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { RepeatedCalls } from './repeated-calls'
import { TranscriptEntryLines } from '../transcript-entry-lines'
import { TranscriptStepRequest } from './transcript-step-request'
import { TranscriptStepResponse } from './transcript-step-response'

// What one turn step sends and gets back, read off the two history slices it
// sits between. ToolCallExecutor appends the model's answer after the step is
// recorded, so a step's own answer opens the next step's slice.
export interface TurnStepHistory {
  sent: readonly ChatMessage[]
  answered: readonly ChatMessage[]
  // Only the session's last step has any: every earlier step is followed by one
  // whose Request block renders what came after it.
  harnessNotes: readonly ChatMessage[]
}

// One pass of the turn loop, in the three blocks the loop runs them in: what
// the model was sent, what it returned, and what the harness did with that.
// A step's Harness block is what the next step's Request carries as its tool
// result, so the blocks chain and a loop reads as a loop.
export class TranscriptTurnStep {
  private readonly request: TranscriptStepRequest
  private readonly response: TranscriptStepResponse

  constructor(skills: LoadedSkills, repeats: RepeatedCalls) {
    this.request = new TranscriptStepRequest(skills)
    this.response = new TranscriptStepResponse(repeats)
  }

  build(
    step: RecordedTurnStep,
    history: TurnStepHistory,
    progressLines: readonly ProgressLine[],
    ending: RecordedEnding | null,
  ): string[] {
    return [
      `### Turn step ${step.position.step + 1}`,
      '',
      ...this.request.lines(step, history.sent),
      '',
      ...this.response.lines(history.answered, step.response.charge, step.response.providerCall),
      '',
      ...TranscriptTurnStep.harness(progressLines, ending, history.harnessNotes),
    ]
  }

  // The Outcome line sits here because the harness is what decides whether the
  // turn goes on. The model never ends a turn, so a step that ends one is a
  // harness verdict on what the tool calls returned.
  private static harness(
    progressLines: readonly ProgressLine[],
    ending: RecordedEnding | null,
    harnessNotes: readonly ChatMessage[],
  ): string[] {
    return [
      'Harness',
      ...progressLines.map(TranscriptEntryLines.line),
      ...harnessNotes.map((message) => `- ${message.content}`),
      `- Outcome: ${ending?.kind ?? 'continue'}`,
    ]
  }
}
