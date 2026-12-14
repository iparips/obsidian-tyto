import { AskingAction } from '../models/panel-action'
import { PanelEntry, PanelState, Phase } from '../models/panel-state'

// The entries the turn asks the user through, and what becomes of each once they
// have acted or the turn has ended. A pending control that no longer does
// anything is worse than a line saying what happened.
export class AskedEntries {
  static reduce(state: PanelState, action: AskingAction): PanelState {
    switch (action.type) {
      case 'choiceRequested':
        return AskedEntries.choiceRequested(state, action.candidates, action.purpose)
      case 'choiceAnswered':
        return AskedEntries.choiceAnswered(state, action.chosen)
      case 'questionAsked':
        return AskedEntries.questionAsked(state, action.text, action.suggestions)
      case 'questionAnswered':
        return AskedEntries.questionAnswered(state, 'thinking')
    }
  }

  private static choiceRequested(
    state: PanelState,
    candidates: string[],
    purpose: string,
  ): PanelState {
    return state.withEntry('choosing', {
      kind: 'choice',
      candidates,
      pending: true,
      text: purpose,
    })
  }

  private static questionAsked(state: PanelState, text: string, suggestions: string[]): PanelState {
    return state.withEntry('asking', {
      kind: 'question',
      pending: true,
      suggestions,
      text,
    })
  }

  // Back to thinking rather than idle: the turn is still running, and the panel
  // reads as the turn continuing rather than as one that ended.
  private static choiceAnswered(state: PanelState, chosen: string | null): PanelState {
    return state
      .withPhase('thinking')
      .mapEntries((entry) => AskedEntries.settledChoice(entry, chosen))
  }

  // The text stays and the suggestions go, so a user who dismissed the notice
  // can still read what was asked without a control that no longer acts (FR32).
  private static questionAnswered(state: PanelState, phase: Phase): PanelState {
    return state
      .withPhase(phase)
      .mapEntries((entry) =>
        entry.kind === 'question' && entry.pending ? { ...entry, pending: false } : entry,
      )
  }

  // A turn that ends leaves nothing answerable behind it, so both askers'
  // entries settle whichever way the turn went. A choice the user never made is
  // the third outcome, and it says the turn ended rather than that they
  // declined.
  static turnEnded(state: PanelState): PanelState {
    return AskedEntries.questionAnswered(AskedEntries.unanswered(state), state.phase)
  }

  private static unanswered(state: PanelState): PanelState {
    return state.mapEntries((entry) => AskedEntries.settled(entry, UNANSWERED_TEXT))
  }

  private static settledChoice(entry: PanelEntry, chosen: string | null): PanelEntry {
    return AskedEntries.settled(entry, AskedEntries.outcomeText(chosen))
  }

  private static settled(entry: PanelEntry, text: string): PanelEntry {
    if (entry.kind !== 'choice' || !entry.pending) return entry
    return { ...entry, pending: false, text }
  }

  // The pick is named, so the panel records which note the turn was let into.
  private static outcomeText(chosen: string | null): string {
    return chosen === null ? DECLINED_TEXT : `Chose ${chosen}`
  }
}

const DECLINED_TEXT = 'Declined every note offered'
const UNANSWERED_TEXT = 'The turn ended before you picked a note'
