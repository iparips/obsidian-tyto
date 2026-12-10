import { TurnEndingKind } from './turn-ending-kind'

// The endings that may store no reply of their own, so a reduced turn says how it ended (D7).
// Exhausted stores one when its summary landed, and reads this line when it failed.
const ENDING_LINES: Partial<Record<TurnEndingKind, string>> = {
  [TurnEndingKind.Exhausted]: 'Not done: the turn ran out of steps.',
  [TurnEndingKind.Stuck]: 'Not done: the turn was refused the same way twice.',
  [TurnEndingKind.Failed]: 'Not done: the turn failed before it replied.',
}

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

  // A turn restored without its ending says only that it was not done (D8).
  static buildEndingLine(kind: TurnEndingKind | null): string {
    return (kind && ENDING_LINES[kind]) ?? 'Not done.'
  }

  // Each path as a wikilink without .md, the way the model writes one (D3).
  static buildSourcesLine(sources: readonly string[]): string {
    const links = sources.map((source) => `[[${source.replace(/\.md$/, '')}]]`)
    return `Sources: ${links.join(', ')}`
  }

  // en-US, so the wording reads the same whatever the machine's locale.
  private static count(characters: number): string {
    return characters.toLocaleString('en-US')
  }
}
