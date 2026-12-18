export const TOP_KEYS = ['test_intent', 'rationale', 'given', 'when', 'then'] as const
export const GIVEN_KEYS = [
  'today',
  'target',
  'open_mode',
  'notes',
  'editor',
  'commands',
  'answers',
  'turn_step_budget',
  'search_enabled',
]
export const WHEN_KEYS = ['utterances']
export const THEN_KEYS = ['vault', 'tool_calls', 'conversation', 'runs', 'pass_rate']

// Which group a key belongs in, so a field written in the wrong one says where it goes.
export class CaseGroups {
  static findGroupOf(key: string): string | null {
    if (GIVEN_KEYS.includes(key)) return 'given'
    if (WHEN_KEYS.includes(key)) return 'when'
    if (THEN_KEYS.includes(key)) return 'then'
    return null
  }
}
