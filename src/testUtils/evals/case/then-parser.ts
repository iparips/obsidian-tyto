import { CaseFieldError } from './case-field-error'
import { CaseFields } from './case-fields'
import { THEN_KEYS } from './case-groups'
import { CaseExpectations, VaultExpectations, NoteExpectation } from './eval-case'
import { DEFAULT_PASS_RATE, DEFAULT_RUNS } from '../eval-config'
import { ToolCallsParser } from './tool-calls-parser'
import { ConversationParser } from './conversation-parser'

const SECTIONS = ['vault', 'tool_calls', 'conversation']

export interface ParsedThen {
  expectations: CaseExpectations
  runs: number
  passRate: number
}

// The then group: what must hold, in three sections, and how often.
export class ThenParser {
  static parse(top: CaseFields, target: string | null): ParsedThen {
    const then = top.readMapping('then', THEN_KEYS)
    if (!then || !SECTIONS.some((section) => then.hasKey(section)))
      throw new CaseFieldError('then', 'must name vault, tool_calls or conversation')
    return {
      expectations: {
        vault: ThenParser.parseVault(then, target),
        toolCalls: ToolCallsParser.parse(then),
        conversation: ConversationParser.parse(then),
      },
      runs: ThenParser.parseRuns(then),
      passRate: ThenParser.parsePassRate(then),
    }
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
