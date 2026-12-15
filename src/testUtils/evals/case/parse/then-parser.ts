import { CaseFieldError } from './case-field-error'
import { CaseFields } from './case-fields'
import { THEN_KEYS } from './case-groups'
import {
  CaseExpectations,
  VaultExpectations,
  NoteExpectation,
  TurnExpectations,
} from '../eval-case'
import { DEFAULT_PASS_RATE, DEFAULT_RUNS } from '../../eval-config'
import { ToolCallsParser } from './tool-calls-parser'
import { ConversationParser } from './conversation-parser'

const SECTIONS = ['vault', 'tool_calls', 'conversation']

export interface ParsedThen {
  expectations: CaseExpectations
  runs: number
  passRate: number
}

const TURN_SECTIONS = ['tool_calls', 'conversation']

// The then group: what must hold, in three sections or per turn, and how often.
export class ThenParser {
  static parse(top: CaseFields, target: string | null, utteranceCount: number): ParsedThen {
    const turnKeys = ThenParser.buildTurnKeys(utteranceCount)
    const then = top.readMapping('then', [...THEN_KEYS, ...turnKeys])
    if (!then || ![...SECTIONS, ...turnKeys].some((section) => then.hasKey(section)))
      throw new CaseFieldError('then', 'must name vault, tool_calls, conversation or a turn')
    ThenParser.requireNoTopLevelTurnSection(then, utteranceCount)
    return {
      expectations: {
        vault: ThenParser.parseVault(then, target),
        toolCalls: ToolCallsParser.parse(then),
        conversation: ConversationParser.parse(then),
        turns: ThenParser.parseTurns(then, turnKeys),
      },
      runs: ThenParser.parseRuns(then),
      passRate: ThenParser.parsePassRate(then),
    }
  }

  // None for a single utterance, whose checks sit at the top of then.
  private static buildTurnKeys(utteranceCount: number): string[] {
    if (utteranceCount < 2) return []
    return Array.from({ length: utteranceCount }, (_, at) => `turn ${at + 1}`)
  }

  // Which turn a top-level section meant would be a guess.
  private static requireNoTopLevelTurnSection(then: CaseFields, utteranceCount: number): void {
    const section = TURN_SECTIONS.find((key) => then.hasKey(key))
    if (utteranceCount > 1 && section)
      throw new CaseFieldError(
        then.fieldOf(section),
        'must sit under turn N with several utterances',
      )
  }

  private static parseTurns(
    then: CaseFields,
    turnKeys: readonly string[],
  ): Map<number, TurnExpectations> {
    const turns = new Map<number, TurnExpectations>()
    turnKeys.forEach((key, at) => {
      const turn = then.readMapping(key, TURN_SECTIONS)
      if (turn)
        turns.set(at + 1, {
          toolCalls: ToolCallsParser.parse(turn),
          conversation: ConversationParser.parse(turn),
        })
    })
    return turns
  }

  private static parseRuns(then: CaseFields): number {
    const runs = then.readNumber('runs', DEFAULT_RUNS)
    if (!Number.isInteger(runs) || runs < 1)
      throw new CaseFieldError('then.runs', 'must be a whole number above 0')
    return runs
  }

  private static parsePassRate(then: CaseFields): number {
    const passRate = then.readNumber('pass_rate', DEFAULT_PASS_RATE)
    if (passRate < 0 || passRate > 1) throw new CaseFieldError('then.pass_rate', 'must be 0 to 1')
    return passRate
  }

  private static parseVault(then: CaseFields, target: string | null): VaultExpectations | null {
    const vault = then.readMapping('vault', ['note', 'changed_only'])
    if (!vault) return null
    const changedOnly = vault.readListOrNull('changed_only')
    return {
      note: ThenParser.parseNote(vault, target),
      changedOnly: changedOnly === null ? null : vault.readStrings('changed_only'),
    }
  }

  private static parseNote(vault: CaseFields, target: string | null): NoteExpectation | null {
    const note = vault.readMapping('note', ['path', 'equals', 'contains', 'under'])
    if (!note) return null
    const path = note.readString('path') ?? target
    if (path === null)
      throw new CaseFieldError(note.fieldOf('path'), 'is required with no given.target')
    const expectation = {
      path,
      equals: note.readString('equals'),
      contains: note.readStrings('contains'),
      under: ThenParser.parseUnder(note),
    }
    ThenParser.requireOneCheck(note, expectation)
    return expectation
  }

  private static parseUnder(note: CaseFields): NoteExpectation['under'] {
    const under = note.readMapping('under', ['heading', 'contains'])
    if (!under) return null
    return { heading: under.readRequiredString('heading'), contains: under.readStrings('contains') }
  }

  private static requireOneCheck(note: CaseFields, expectation: NoteExpectation): void {
    const given = [
      expectation.equals !== null,
      expectation.contains.length > 0,
      expectation.under !== null,
    ]
    if (given.filter(Boolean).length !== 1)
      throw new CaseFieldError(note.path, 'takes exactly one of equals, contains and under')
  }
}
