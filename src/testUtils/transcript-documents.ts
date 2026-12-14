import { TurnEndingKind } from '../model/history/turn-ending-kind'
import { ChatMessage, ToolCall } from '../model/providers/types'
import { DEFAULT_SETTINGS, TytoSettings } from '../settings/settings'
import { PanelEntry, PanelItem, ProgressLine } from '../session/models/panel-state'
import { TranscriptSource } from '../session/transcript/models/transcript-source'
import { RecordedEnding } from '../session/transcript/models/record/recorded-ending'
import { RecordedRequest } from '../session/transcript/models/record/recorded-request'
import { RecordedTurnStep } from '../session/transcript/models/record/recorded-turn-step'
import { StepPosition } from '../session/transcript/models/record/step-position'
import { StepRange } from '../session/transcript/models/record/step-range'
import { StepRanges } from '../session/transcript/models/record/step-ranges'
import { TranscriptPart } from '../session/transcript/models/record/transcript-part'
import { TranscriptRecord } from '../session/transcript/models/record/transcript-record'
import { Transcript } from '../session/transcript/transcript'

// Transcript documents built from what a case states, shared by the tests that
// read one section of the document each.
const copiedAt = new Date(2026, 8, 10, 15, 25)

export const aPart = (version = 1) => [
  new TranscriptPart('systemPrompt', version, `prompt v${version}`),
  new TranscriptPart('dateMessage', 1, 'today is Wednesday'),
  new TranscriptPart('sessionTarget', 1, 'note context'),
]

export const aStep = (
  step: number,
  history: StepRange,
  progressLines: StepRange,
  version = 1,
  turn = 0,
) =>
  new RecordedTurnStep(
    new StepPosition(turn, step),
    new StepRanges(history, progressLines),
    new RecordedRequest(aPart(version)),
  )

export const aGlob = (pattern: string) => new ToolCall('c1', 'glob_notes', { pattern })

// entries are one turn's, which is what most cases are about. items says the
// shape outright, for the cases about what sits beside a turn.
export const turnOf = (entries: PanelEntry[] = []): PanelItem[] =>
  entries.length === 0 ? [] : [{ kind: 'turn', target: 'Journal/09-09-Wed.md', entries }]

// What a case can state about its transcript, every field optional.
export interface TranscriptCase {
  entries?: PanelEntry[]
  items?: PanelItem[]
  history?: ChatMessage[]
  steps?: RecordedTurnStep[]
  endings?: RecordedEnding[]
  parts?: TranscriptPart[]
  settings?: Partial<TytoSettings>
  notePath?: string | null
}

export const documentOf = (transcriptCase: TranscriptCase) =>
  Transcript.build(
    new TranscriptSource(
      {
        copiedAt,
        pluginVersion: '0.1.0',
        notePath:
          transcriptCase.notePath === undefined ? 'Journal/09-09-Wed.md' : transcriptCase.notePath,
        settings: { ...DEFAULT_SETTINGS, ...transcriptCase.settings },
      },
      transcriptCase.items ?? turnOf(transcriptCase.entries),
      transcriptCase.history ?? [],
      new TranscriptRecord(
        transcriptCase.steps ?? [],
        transcriptCase.endings ?? [],
        transcriptCase.parts ?? [],
      ),
    ),
  )

// Two glob steps, the second ending the turn exhausted.
export const twoSteps = () => ({
  entries: [
    { kind: 'user', text: 'find it' },
    {
      kind: 'progress',
      lines: [aGlobLine('**/a.md - 1 note'), aGlobLine('**/b.md - nothing matched')],
    },
  ] as PanelEntry[],
  history: [
    ChatMessage.user('find it'),
    ChatMessage.modelToolCalls([aGlob('**/a.md')]),
    ChatMessage.toolCallResult('c1', 'a.md'),
    ChatMessage.modelToolCalls([aGlob('**/b.md')]),
    ChatMessage.toolCallResult('c1', 'nothing matched'),
  ],
  steps: [
    aStep(0, new StepRange(0, 0), new StepRange(0, 0)),
    aStep(1, new StepRange(1, 2), new StepRange(1, 1)),
  ],
  endings: [new RecordedEnding(0, TurnEndingKind.Exhausted, 1)],
})

const aGlobLine = (detail: string): ProgressLine => ({
  label: 'Globbed',
  detail,
  refused: false,
  note: null,
  wroteDirect: false,
})

// One turn's section alone, so a case about what a turn holds cannot pass on
// text that belongs to the turn after it.
export const turnSectionOf = (document: string, turn: number): string =>
  document.split('## Conversation turn ')[turn] ?? ''

// Asserted as an order rather than as one string, so a case says what has to
// come before what without freezing the blank lines between them.
export const lineOrderIn = (document: string, lines: string[]): boolean =>
  lines.every((line, index) => {
    const at = document.indexOf(line)
    return at !== -1 && (index === 0 || at > document.indexOf(lines[index - 1]))
  })
