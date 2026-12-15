import { CaseFieldError } from './case-field-error'
import { CaseFields } from './case-fields'
import { CallExpectation, ToolCallExpectations } from '../eval-case'
import { ToolNames } from '../tool-names'

const KEYS = [
  'called',
  'not_called',
  'before',
  'one_of',
  'called_with',
  'no_edit',
  'max_turn_steps',
]

// The tool_calls section: which tools the model reached for, and in what order.
export class ToolCallsParser {
  static parse(then: CaseFields): ToolCallExpectations | null {
    const section = then.readMapping('tool_calls', KEYS)
    if (!section) return null
    return {
      called: ToolCallsParser.readToolNames(section, 'called'),
      notCalled: ToolCallsParser.readToolNames(section, 'not_called'),
      before: ToolCallsParser.readPairs(section, 'before'),
      oneOf: ToolCallsParser.readPairs(section, 'one_of'),
      calledWith: section
        .readList('called_with')
        .map((entry, at) => ToolCallsParser.parseCall(section, entry, at)),
      noEdit: section.readBoolean('no_edit'),
      maxTurnSteps: section.has('max_turn_steps') ? section.readNumber('max_turn_steps', 0) : null,
    }
  }

  private static readToolNames(section: CaseFields, key: string): string[] {
    const names = section.readStrings(key)
    names.forEach((name) => ToolCallsParser.requireKnown(section.fieldOf(key), name))
    return names
  }

  private static readPairs(section: CaseFields, key: string): (readonly [string, string])[] {
    return section.readList(key).map((pair, at) => {
      const field = `${section.fieldOf(key)}.${at}`
      if (!ToolCallsParser.isPair(pair)) throw new CaseFieldError(field, 'must be a pair of tools')
      pair.forEach((name) => ToolCallsParser.requireKnown(field, name))
      return [pair[0], pair[1]] as const
    })
  }

  private static isPair(value: unknown): value is [string, string] {
    return (
      Array.isArray(value) && value.length === 2 && value.every((name) => typeof name === 'string')
    )
  }

  private static parseCall(section: CaseFields, entry: unknown, at: number): CallExpectation {
    const call = CaseFields.of(entry, `${section.fieldOf('called_with')}.${at}`, ['tool', 'args'])
    const tool = call.readRequiredString('tool')
    ToolCallsParser.requireKnown(call.fieldOf('tool'), tool)
    return { tool, args: Object.fromEntries(call.readEntries('args')) }
  }

  private static requireKnown(field: string, name: string): void {
    if (!ToolNames.isKnown(name)) throw new CaseFieldError(field, `${name} is not a tool`)
  }
}
