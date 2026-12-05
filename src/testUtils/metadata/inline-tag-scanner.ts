const FENCE = /^\s*(```|~~~)/
const INLINE_CODE = /`[^`\n]*`/g
const TAG = /(?:^|\s)#([\p{L}\p{N}_/-]+)/gmu
const DIGITS_ONLY = /^\d+$/

// The inline half of Obsidian's tag parse: a hash at a line start or after
// whitespace, outside code. Each occurrence is returned, since counting is TagReader's.
export class InlineTagScanner {
  // The body after the frontmatter, so a hash in YAML is never read as inline.
  static scan(body: string): string[] {
    const prose = InlineTagScanner.withoutCode(body)
    return [...prose.matchAll(TAG)]
      .map((match) => match[1])
      .filter((run) => !DIGITS_ONLY.test(run))
      .map((run) => `#${run}`)
  }

  // Code is blanked rather than cut, so the whitespace either side of it still
  // separates what follows from what came before.
  private static withoutCode(body: string): string {
    return InlineTagScanner.withoutFencedBlocks(body).replace(INLINE_CODE, ' ')
  }

  private static withoutFencedBlocks(body: string): string {
    let inFence = false
    return body
      .split('\n')
      .map((line) => {
        const isFence = FENCE.test(line)
        if (isFence) inFence = !inFence
        return isFence || inFence ? '' : line
      })
      .join('\n')
  }
}
