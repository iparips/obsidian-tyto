import { TFile } from './files'

export interface Loc {
  line: number
  col: number
  offset: number
}

export interface Pos {
  start: Loc
  end: Loc
}

export interface TagCache {
  tag: string
  position: Pos
}

// Every key the note's YAML holds, as Obsidian caches it.
export type FrontMatterCache = Record<string, unknown>

export interface CachedMetadata {
  tags?: TagCache[]
  frontmatter?: FrontMatterCache
}

export interface MetadataCache {
  getFileCache(file: TFile): CachedMetadata | null
}

// Obsidian's combines the inline hashes and the frontmatter tags into one
// array, and answers null for a note carrying neither.
export function getAllTags(cache: CachedMetadata): string[] | null {
  const inline = (cache.tags ?? []).map((entry) => entry.tag)
  const all = [...inline, ...(parseFrontMatterTags(cache.frontmatter) ?? [])]
  return all.length > 0 ? all : null
}

// Reads every tags or tag key, in any case, as a list or as a string split on
// commas and whitespace, hashing each entry once.
export function parseFrontMatterTags(
  frontmatter: FrontMatterCache | null | undefined,
): string[] | null {
  const keys = Object.keys(frontmatter ?? {}).filter((key) => /^tags?$/i.test(key))
  const entries = keys.flatMap((key) => entriesOf(frontmatter?.[key]))
  const tags = entries.filter((entry) => entry !== '' && entry !== '#').map(hashed)
  return tags.length > 0 ? tags : null
}

function entriesOf(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((entry) => String(entry).trim())
  if (typeof value === 'string') return value.split(/[,\s]+/)
  return []
}

function hashed(tag: string): string {
  return tag.startsWith('#') ? tag : `#${tag}`
}
