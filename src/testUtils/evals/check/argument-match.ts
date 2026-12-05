// A loose match, so a case never pins the model's wording: a string by
// case-insensitive substring, an array by inclusion, anything else by equality.
export class ArgumentMatch {
  static matches(expected: Record<string, unknown>, actual: Record<string, unknown>): boolean {
    return Object.entries(expected).every(([key, value]) =>
      ArgumentMatch.matchesValue(value, actual[key]),
    )
  }

  private static matchesValue(expected: unknown, actual: unknown): boolean {
    if (typeof expected === 'string' && typeof actual === 'string')
      return actual.toLowerCase().includes(expected.toLowerCase())
    if (Array.isArray(expected) && Array.isArray(actual))
      return expected.every((entry) =>
        actual.some((item) => ArgumentMatch.matchesValue(entry, item)),
      )
    return JSON.stringify(expected) === JSON.stringify(actual)
  }
}
