// The wording abridging adds to what a request sends, so a model reading a cut
// turn sees that it was cut and by how much.
export const CLIPPED_RESULT_LENGTH = 500
export const CLIPPED_ARGUMENT_LENGTH = 300

export class AbridgedText {
  static clipResult(content: string): string {
    if (content.length <= CLIPPED_RESULT_LENGTH) return content
    const more = AbridgedText.count(content.length - CLIPPED_RESULT_LENGTH)
    return `${content.slice(0, CLIPPED_RESULT_LENGTH)}\n[clipped: ${more} more characters]`
  }

  static describeArgument(value: string): string {
    return `[${AbridgedText.count(value.length)} characters, not resent]`
  }

  // en-US, so the wording reads the same whatever the machine's locale.
  private static count(characters: number): string {
    return characters.toLocaleString('en-US')
  }
}
