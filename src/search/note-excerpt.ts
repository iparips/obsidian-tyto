const EXCERPT_WIDTH = 200

// Cut around the match offset the SearchResult already carries, so one hit
// costs a fixed payload however large the note is (NFR6).
export class NoteExcerpt {
  static around(content: string, offset: number): string {
    const [start, end] = NoteExcerpt.windowAround(content, offset)
    return NoteExcerpt.ellipsed(content.slice(start, end).trim(), start, end, content.length)
  }

  // How many matches fall outside the window around(content, matches[0].index) cuts.
  // One straddling an edge counts as outside, since its text is not all shown.
  static countMatchesOutside(content: string, matches: readonly RegExpMatchArray[]): number {
    const [start, end] = NoteExcerpt.windowAround(content, matches[0]?.index ?? 0)
    return matches.filter((match) => !NoteExcerpt.isInside(match, start, end)).length
  }

  private static windowAround(content: string, offset: number): readonly [number, number] {
    const start = Math.max(0, offset - EXCERPT_WIDTH / 2)
    const end = Math.min(content.length, start + EXCERPT_WIDTH)
    return [start, end]
  }

  private static isInside(match: RegExpMatchArray, start: number, end: number): boolean {
    const index = match.index ?? 0
    return index >= start && index + match[0].length <= end
  }

  private static ellipsed(body: string, start: number, end: number, length: number): string {
    const opener = start > 0 ? '...' : ''
    const closer = end < length ? '...' : ''
    return `${opener}${body}${closer}`
  }
}
