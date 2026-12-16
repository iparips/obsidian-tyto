import { CHOICE_LIMIT, PatternRepeat } from './pattern-repeat'

// One token per match, leftmost alternative first: an escape, a character class,
// a group opening, a group closing, a quantifier, or any other single character.
const TOKEN =
  /\\[\s\S]|\[\^?(?:[^\]\\]|\\[\s\S])*\]|\((?:\?(?:[=!]|<[=!]|<[\w$]+>|[a-z]*(?:-[a-z]*)?:))?|\)|(?:[*+?]|\{\d+(?:,\d*)?\})\??|[\s\S]/g
const QUANTIFIER = /^(?:[*+?]|\{\d+(?:,\d*)?\})\??$/

// Refuses the two shapes that make RegExp backtrack for seconds: a repeated group,
// and repeats whose choices multiply past CHOICE_LIMIT, as ADR 2 records.
export class PatternShapeChecker {
  // Null when the pattern may run.
  static findRefusalReason(pattern: string): string | null {
    const repeats = PatternShapeChecker.findRepeats(pattern)
    if (repeats.some((repeat) => repeat.followsGroup))
      return PatternShapeChecker.buildGroupRefusal(pattern)
    const product = repeats.reduce((total, repeat) => total * repeat.choices, 1)
    if (product > CHOICE_LIMIT) return PatternShapeChecker.buildChoicesRefusal(pattern, product)
    return null
  }

  private static findRepeats(pattern: string): PatternRepeat[] {
    const tokens = [...pattern.matchAll(TOKEN)].map((match) => match[0])
    return tokens
      .map((token, index) => ({ token, previous: tokens[index - 1] }))
      .filter(({ token }) => QUANTIFIER.test(token))
      .map(({ token, previous }) => PatternRepeat.read(token, previous === ')'))
  }

  private static buildGroupRefusal(pattern: string): string {
    return `${pattern} repeats a group (a group followed by *, +, ? or {...}), which can freeze the search. Drop the repeat after the group, or search for the plain words.`
  }

  private static buildChoicesRefusal(pattern: string, product: number): string {
    return `${pattern} has repeats whose choices multiply to ${product}, past ${CHOICE_LIMIT}, which can freeze the search: *, + and {n,} count ${CHOICE_LIMIT}, {n,m} counts m-n+1, ? counts 2 and {n} counts 1. Keep one *, + or range and no other repeat with a choice, use fixed counts such as \\d{4}, which count 1, or search for the plain words.`
  }
}
