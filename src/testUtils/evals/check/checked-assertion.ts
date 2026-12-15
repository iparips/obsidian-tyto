// given holds the one assertion no case writes: every question the model asked had a scripted answer.
export type AssertionSection = 'given' | 'vault' | TurnSection | `turn ${number} ${TurnSection}`

type TurnSection = 'tool_calls' | 'conversation'

// One assertion a check made, held or broken, in words a log and an issue line print.
export class CheckedAssertion {
  // eslint-disable-next-line max-params -- An assertion's four words and its held flag; bundling two only lengthens every call
  private constructor(
    readonly section: AssertionSection,
    readonly assertion: string,
    readonly expected: string,
    readonly actual: string,
    readonly held: boolean,
  ) {}

  static held(
    section: AssertionSection,
    assertion: string,
    expected: string,
    actual: string,
  ): CheckedAssertion {
    return new CheckedAssertion(section, assertion, expected, actual, true)
  }

  static broken(
    section: AssertionSection,
    assertion: string,
    expected: string,
    actual: string,
  ): CheckedAssertion {
    return new CheckedAssertion(section, assertion, expected, actual, false)
  }

  // eslint-disable-next-line max-params -- An assertion's four words and its held flag; bundling two only lengthens every call
  static of(
    held: boolean,
    section: AssertionSection,
    assertion: string,
    expected: string,
    actual: string,
  ): CheckedAssertion {
    return new CheckedAssertion(section, assertion, expected, actual, held)
  }

  // The same assertion, labelled with the turn of a several-utterance case it checked.
  inTurn(turn: number): CheckedAssertion {
    const section = this.section.replace(/^turn \d+ /, '') as TurnSection
    return new CheckedAssertion(
      `turn ${turn} ${section}`,
      this.assertion,
      this.expected,
      this.actual,
      this.held,
    )
  }

  // What two runs breaking the same assertion share, so the tally can count them together.
  getKey(): string {
    return `${this.section}.${this.assertion}: ${this.expected}`
  }
}
