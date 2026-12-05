// given holds the one assertion no case writes: every question the model asked had a scripted answer.
export type AssertionSection = 'given' | 'vault' | 'tool_calls' | 'conversation'

// One assertion a check made, held or broken, in words a log and an issue line print.
export class CheckedAssertion {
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

  static of(
    held: boolean,
    section: AssertionSection,
    assertion: string,
    expected: string,
    actual: string,
  ): CheckedAssertion {
    return new CheckedAssertion(section, assertion, expected, actual, held)
  }

  // What two runs breaking the same assertion share, so the tally can count them together.
  getKey(): string {
    return `${this.section}.${this.assertion}: ${this.expected}`
  }
}
