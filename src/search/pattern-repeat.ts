// The cap on a pattern's product of choices, and what an unbounded repeat counts as,
// so a lone .* passes and .* beside any other varying repeat does not.
export const CHOICE_LIMIT = 50

const COUNTED = /^\{(\d+)(,(\d*))?\}/

// One quantifier in a search pattern, and how many lengths it lets its atom take:
// a fixed count gives the engine no choice, a range gives it max - min + 1.
export class PatternRepeat {
  constructor(
    readonly followsGroup: boolean,
    readonly choices: number,
  ) {}

  static read(quantifier: string, followsGroup: boolean): PatternRepeat {
    return new PatternRepeat(followsGroup, PatternRepeat.countChoices(quantifier))
  }

  private static countChoices(quantifier: string): number {
    if (quantifier.startsWith('?')) return 2
    const counted = COUNTED.exec(quantifier)
    if (counted === null) return CHOICE_LIMIT
    return PatternRepeat.countRangeChoices(counted)
  }

  private static countRangeChoices(counted: RegExpExecArray): number {
    const [, min, comma, max] = counted
    if (comma === undefined) return 1
    if (max === '') return CHOICE_LIMIT
    return Number(max) - Number(min) + 1
  }
}
