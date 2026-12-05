import { PanelState, ProgressLine, TurnSpendReport } from './panel-state'

// What lands on the open turn's progress entry: the lines it did, and the facts
// about the turn as a whole that the block's header names.
export class ProgressEntries {
  // Into the open turn's progress entry wherever it sits, rather than only when
  // it is last: a skill or command entry landing between two lines must not
  // split one turn's record into two lists.
  static withProgressLine(state: PanelState, line: ProgressLine): PanelState {
    return state.withOpenTurn((turn) => {
      const at = turn.entries.findLastIndex((entry) => entry.kind === 'progress')
      if (at === -1)
        return { ...turn, entries: [...turn.entries, { kind: 'progress', lines: [line] }] }
      const open = turn.entries[at] as { kind: 'progress'; lines: ProgressLine[] }
      return {
        ...turn,
        entries: turn.entries.with(at, { kind: 'progress', lines: [...open.lines, line] }),
      }
    })
  }

  // Onto the open turn's progress entry, which is the block the summary heads.
  // A turn charged before it published any line opens the entry, so the spend
  // shows on a step that did its work in one model call and listed nothing.
  static withSpend(state: PanelState, spend: TurnSpendReport): PanelState {
    return state.withOpenTurn((turn) => {
      const at = turn.entries.findLastIndex((entry) => entry.kind === 'progress')
      if (at === -1)
        return { ...turn, entries: [...turn.entries, { kind: 'progress', lines: [], spend }] }
      const open = turn.entries[at] as { kind: 'progress'; lines: ProgressLine[] }
      return { ...turn, entries: turn.entries.with(at, { ...open, spend }) }
    })
  }
}
