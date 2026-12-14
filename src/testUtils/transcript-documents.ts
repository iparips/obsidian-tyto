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
import { aPanelTurn, aProgressEntry, aProgressLine, aUserEntry } from './panel-entries'

// Transcript documents built from what a case states, shared by the tests that
// read one section of the document each.
const copiedAt = new Date(2026, 8, 10, 15, 25)

export const aPart = (version = 1) => [
  new TranscriptPart('systemPrompt', version, `prompt v${version}`),
  new TranscriptPart('dateMessage', 1, 'today is Wednesday'),
  new TranscriptPart('sessionTarget', 1, 'note context'),
]

// Turn 0 and the first version of each part, unless the case says otherwise.
export const aStep = (
  step: number,
  history: StepRange,
  progressLines: StepRange,
  { version = 1, turn = 0 }: { version?: number; turn?: number } = {},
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
    aUserEntry('find it'),
    aProgressEntry(aGlobLine('**/a.md - 1 note'), aGlobLine('**/b.md - nothing matched')),
  ],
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

const aGlobLine = (detail: string): ProgressLine => aProgressLine('Globbed', detail)

// Two turns on one note, each a single step that ended on a reply: a case about
// where one turn's work stops adds the history the two shared.
export const twoRepliedTurns = () => ({
  items: [
    aPanelTurn([aUserEntry('add milk')], 'todo.md'),
    aPanelTurn([aUserEntry('ok')], 'todo.md'),
  ],
  steps: [
    aStep(0, new StepRange(0, 0), new StepRange(0, -1)),
    aStep(0, new StepRange(2, 2), new StepRange(0, -1), { turn: 1 }),
  ],
  endings: [
    new RecordedEnding(0, TurnEndingKind.Replied, 0),
    new RecordedEnding(1, TurnEndingKind.Replied, 0),
  ],
})

// One grep made twice in a turn, missing both times, each call answered under its own id.
export const aRepeatedGrep = (pattern: string): ChatMessage[] => [
  ChatMessage.user(`find ${pattern}`),
  ChatMessage.modelToolCalls([new ToolCall('c1', 'grep_notes', { pattern })]),
  ChatMessage.toolCallResult('c1', 'nothing matched'),
  ChatMessage.modelToolCalls([new ToolCall('c2', 'grep_notes', { pattern })]),
  ChatMessage.toolCallResult('c2', 'nothing matched'),
]

// An earlier turn as a cut history sends it: the question, a grep with the
// model's words beside it, what the grep found, and the reply.
export const aGrepExchange = (pattern: string, result: string): ChatMessage[] => [
  ChatMessage.user('what was hard'),
  ChatMessage.modelToolCalls([new ToolCall('c1', 'grep_notes', { pattern })], 'looking'),
  ChatMessage.toolCallResult('c1', result),
  ChatMessage.model('the swim'),
]

// A note context long enough that a diff of one changed line is shorter than the note.
export const noteContextWith = (extra: string): string =>
  [
    'Note path: a.md',
    '# Wednesday',
    '',
    '## Morning',
    '- coffee',
    '- standup',
    '',
    '## Evening',
    '- dinner',
    extra,
  ].join('\n')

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
