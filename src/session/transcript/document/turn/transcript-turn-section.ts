import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { ProgressLine } from '../../../models/panel-state'
import { TurnEndingKind } from '../../../../model'
import { LoadedSkills } from '../loaded-skills'
import { RecordedEnding } from '../../models/record/recorded-ending'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { TranscriptSource } from '../../models/transcript-source'
import { TranscriptTurn } from '../../models/transcript-turn'
import { CallsOfStep } from './calls-of-step'
import { RepeatedCalls } from './repeated-calls'
import { TranscriptEntryLines } from '../transcript-entry-lines'
import { TranscriptEarlierTurns } from './transcript-earlier-turns'
import { TranscriptTurnStep } from './transcript-turn-step'

// One conversation turn: the utterance, the harness work before the first model
// call, the turn steps it spent, and whatever the panel showed beside them.
// The turn's own closing note, which carries no tool calls and is neither the
// utterance nor a tool result.
const isModelText = (message: ChatMessage): boolean =>
  !message.hasToolCalls() && !message.isUser() && !message.isToolResult() && !message.isSystem()

export class TranscriptTurnSection {
  constructor(
    private source: TranscriptSource,
    private progressLines: readonly ProgressLine[],
    private skills: LoadedSkills,
  ) {}

  build(turn: TranscriptTurn): string[] {
    const steps = this.source.record.stepsOfTurn(turn.index)
    // Built per turn rather than per document, since the window a repeat is
    // judged in is the turn.
    const repeats = RepeatedCalls.of(
      steps.map((step, index) => this.callsOf(step, steps[index + 1])),
    )
    const turnStep = new TranscriptTurnStep(this.skills, repeats)
    return [
      `## Conversation turn ${turn.index + 1}`,
      '',
      `Utterance: ${turn.utterance}`,
      ...TranscriptEntryLines.transcription(turn.transcriptionMs()),
      '',
      ...TranscriptEarlierTurns.build(turn.index, steps[0]),
      ...this.setup(turn.index, steps),
      ...steps.flatMap((step, index) => [...this.step(step, steps, index, turnStep), '']),
      ...turn.entriesBesideSteps().flatMap((entry) => [...TranscriptEntryLines.of(entry), '']),
    ]
  }

  // TurnRunnerFactory resolves the note and collects its AGENTS.md chain before
  // the loop starts, so what it narrates belongs ahead of the first step rather
  // than inside a step no model call produced.
  // Bounded at both ends. A turn that spent no steps has no first step to slice
  // to, so an unbounded start would reprint every line the session ever had.
  private setup(turn: number, steps: readonly RecordedTurnStep[]): string[] {
    const before = this.progressLines.slice(
      this.previousTurnEndedAt(turn),
      steps[0]?.ranges.progressLines.first ?? this.progressLines.length,
    )
    if (before.length === 0) return []
    return ['### Setup', '', ...before.map(TranscriptEntryLines.line), '']
  }

  // The line after the last one any earlier turn claimed. A step that published
  // nothing carries an empty range, so the search skips it rather than slicing
  // from a last that sits below its first.
  private previousTurnEndedAt(turn: number): number {
    const earlier = this.source.record.steps.filter(
      (step) => step.position.turn < turn && !step.ranges.progressLines.isEmpty(),
    )
    const last = earlier.at(-1)
    return last ? last.ranges.progressLines.last + 1 : 0
  }

  // The step's own answer opens the next step's history slice, so a step is
  // written from the slice it was sent and the one after it.
  private step(
    step: RecordedTurnStep,
    steps: readonly RecordedTurnStep[],
    at: number,
    turnStep: TranscriptTurnStep,
  ): string[] {
    const last = at === steps.length - 1
    const ending = last ? this.source.record.endingOfTurn(step.position.turn) : null
    return turnStep.build(
      step,
      {
        sent: this.slice(step),
        answered: this.answered(step, steps[at + 1], ending),
        harnessNotes: this.harnessNotesAfter(step),
      },
      this.progressLinesOf(step),
      ending,
    )
  }

  // ToolCallExecutor appends the model's call message and then each result, so
  // a step's calls and their answers land in the same slice: the one the step
  // after it was sent, which is where its Response block already reads them.
  private callsOf(step: RecordedTurnStep, next: RecordedTurnStep | undefined): CallsOfStep {
    const answered = next ? this.slice(next) : this.tail(step)
    return new CallsOfStep(
      step.position.step,
      answered.flatMap((message) => message.toolCalls),
      resultsByCallId(answered),
    )
  }

  // Every step but the session's last is followed by one whose Request block
  // carries the messages after it, since a recorded step opens where the one
  // before it closed. The last has no such step, so a retarget appended once
  // the session went idle is only written if its Harness block says it.
  private harnessNotesAfter(step: RecordedTurnStep): readonly ChatMessage[] {
    if (step !== this.source.record.steps.at(-1)) return []
    return this.tail(step).filter((message) => message.isSystem())
  }

  // The last step has no step after it, so its answer sits in the tail. On four
  // of the six endings TurnEndingService closes that tail with the turn's own
  // note, which is the harness speaking rather than the model. Replied, Answered
  // and an exhausted turn's summary close it with the model's own words, so all keep it whole.
  private answered(
    step: RecordedTurnStep,
    next: RecordedTurnStep | undefined,
    ending: RecordedEnding | null,
  ): readonly ChatMessage[] {
    if (next) return this.slice(next)
    const tail = this.tail(step)
    if (!ending || TranscriptTurnSection.closesWithTheModelsOwnWords(ending)) return tail
    return tail.slice(0, TranscriptTurnSection.lastModelNoteAt(tail))
  }

  private static closesWithTheModelsOwnWords(ending: RecordedEnding): boolean {
    return (
      ending.kind === TurnEndingKind.Replied ||
      ending.kind === TurnEndingKind.Answered ||
      ending.kind === TurnEndingKind.Exhausted
    )
  }

  private static lastModelNoteAt(tail: readonly ChatMessage[]): number {
    const at = tail.findLastIndex((message) => isModelText(message))
    return at === -1 ? tail.length : at
  }

  private progressLinesOf(step: RecordedTurnStep): ProgressLine[] {
    if (step.ranges.progressLines.isEmpty()) return []
    return this.progressLines.slice(
      step.ranges.progressLines.first,
      step.ranges.progressLines.last + 1,
    )
  }

  private slice(step: RecordedTurnStep): readonly ChatMessage[] {
    return this.source.chatHistory.slice(step.ranges.history.first, step.ranges.history.last + 1)
  }

  // What a step got back when no step of its own turn follows it: the messages
  // the turn appended once the loop stopped. Bounded by the next step of the
  // session rather than running to the end of the history, since a turn that
  // replied is followed by the next turn's work and that belongs to that turn.
  private tail(step: RecordedTurnStep): readonly ChatMessage[] {
    return this.source.chatHistory.slice(step.ranges.history.last + 1, this.nextStepStartsAt(step))
  }

  // Undefined where nothing follows, which slices to the end of the history.
  private nextStepStartsAt(step: RecordedTurnStep): number | undefined {
    const at = this.source.record.steps.indexOf(step)
    return this.source.record.steps[at + 1]?.ranges.history.first
  }
}

// A result names the call it answers by id, which is what pairs the two without
// anything new being recorded.
const resultsByCallId = (messages: readonly ChatMessage[]): ReadonlyMap<string, string> =>
  new Map(
    messages
      .filter((message) => message.isToolResult())
      .map((message) => [message.toolCallId, message.content]),
  )
