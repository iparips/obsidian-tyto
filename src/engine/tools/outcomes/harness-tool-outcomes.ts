/* eslint-disable max-classes-per-file -- HarnessToolOutcome's four states */
import { NoteOpenedByObsidianCommand } from '../../../commands/models/note-opened-by-obsidian-command'
import { ChoiceRequest } from '../../waiting/choice-request'
import { ProgressLine } from '../../progress-line'
import { HarnessToolOutcomeKind } from './harness-tool-outcome-kind'

// One class per kind, so a tool constructs its result rather than assembling an
// object literal the type checks structurally. The kind is readonly on each, so
// the union still narrows on it.

// Nothing further: a glob, a grep, a read. The text is the whole result.
export class TextReturned {
  readonly kind = HarnessToolOutcomeKind.Text as const

  constructor(
    readonly result: string,
    readonly publishStepSummary?: ProgressLine,
    // A read of several notes says it read each, as one read per note did.
    readonly publishFurtherProgressLines: readonly ProgressLine[] = [],
  ) {}

  // The first line is the summary, so a dispatcher reading only that still shows one.
  static publishingEach(result: string, progressLines: readonly ProgressLine[]): TextReturned {
    const [summary, ...further] = progressLines
    return new TextReturned(result, summary, further)
  }

  // Every refusal is a step, since it spent an iteration and is usually what the
  // user most needs to see when a turn goes nowhere.
  static refusing(reason: string): TextReturned {
    return new TextReturned(reason, ProgressLine.refusedByUnnamedTool(reason))
  }
}

// Park the turn until a person picks one of the offered notes.
export class ChoiceOffered {
  readonly kind = HarnessToolOutcomeKind.Choice as const

  constructor(
    readonly result: string,
    readonly presentChoiceToUser: ChoiceRequest,
    readonly publishStepSummary?: ProgressLine,
  ) {}
}

// Open this path and move the session onto it.
export class NoteOpenRequested {
  readonly kind = HarnessToolOutcomeKind.OpenNote as const

  constructor(
    readonly result: string,
    readonly openNoteAtPath: string,
    readonly publishStepSummary?: ProgressLine,
  ) {}
}

// A command ran, and may have moved the note under the session. It carries no
// result text: what the model is told depends on whether the opened note turned
// out to be editable, which only the dispatcher can observe.
export class ObsidianCommandRan {
  readonly kind = HarnessToolOutcomeKind.ObsidianCommandRan as const
  readonly result = ''

  constructor(
    readonly recordNoteOpenedByObsidianCommand: NoteOpenedByObsidianCommand,
    readonly publishStepSummary?: ProgressLine,
  ) {}
}
/* eslint-enable max-classes-per-file -- the union ends with the file */
