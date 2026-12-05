import { CachedMetadata, FrontMatterCache, TagCache } from 'obsidian'
import { parse } from 'yaml'
import { InlineTagScanner } from './inline-tag-scanner'

const DELIMITER = '---'

// What Obsidian's metadata cache holds for a note's text: the raw parse, with
// normalising left to getAllTags as in the app.
export class NoteMetadataParser {
  static parse(content: string): CachedMetadata {
    const lines = content.split('\n')
    const closing = NoteMetadataParser.findClosingLine(lines)
    if (closing === -1) return { tags: NoteMetadataParser.tagsIn(content) }
    const body = lines.slice(closing + 1).join('\n')
    const frontmatter = NoteMetadataParser.parseYaml(lines.slice(1, closing).join('\n'))
    return frontmatter
      ? { tags: NoteMetadataParser.tagsIn(body), frontmatter }
      : { tags: NoteMetadataParser.tagsIn(body) }
  }

  // -1 when the note opens no block, or opens one it never closes.
  private static findClosingLine(lines: readonly string[]): number {
    if (lines[0] !== DELIMITER) return -1
    return lines.indexOf(DELIMITER, 1)
  }

  // Obsidian shows a block that fails to parse as text, with nothing cached.
  private static parseYaml(yaml: string): FrontMatterCache | null {
    try {
      const parsed: unknown = parse(yaml)
      return NoteMetadataParser.isObject(parsed) ? (parsed as FrontMatterCache) : null
    } catch {
      return null
    }
  }

  private static isObject(value: unknown): boolean {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }

  // TagReader never reads a position, so each stays zero.
  private static tagsIn(body: string): TagCache[] {
    const at = { line: 0, col: 0, offset: 0 }
    return InlineTagScanner.scan(body).map((tag) => ({ tag, position: { start: at, end: at } }))
  }
}
