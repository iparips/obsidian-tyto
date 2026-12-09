// Obsidian bundles moment and exports it; this mock stands in for that export.
export { default as moment } from 'moment'

export interface EditorPosition {
  line: number
  ch: number
}

export interface FileStats {
  mtime: number
}

export interface TAbstractFile {
  path: string
}

export interface TFile extends TAbstractFile {
  basename: string
  stat: FileStats
}

// A class rather than an interface, because SkillRepository narrows a folder's
// children with instanceof.
export class TFolder implements TAbstractFile {
  constructor(
    public path: string,
    public children: TAbstractFile[] = [],
  ) {}
}

// Obsidian's collapses duplicate and trailing slashes and strips a leading one.
export function normalizePath(path: string): string {
  return path.replace(/\/+/g, '/').replace(/^\/+|\/+$/g, '')
}

export class Plugin {}

export class ItemView {
  contentEl = document.createElement('div')
  constructor(public leaf: unknown) {}
}

export class PluginSettingTab {
  containerEl = document.createElement('div')
  constructor(
    public app: unknown,
    public plugin: unknown,
  ) {}
}

export class Modal {
  contentEl = document.createElement('div')
  constructor(public app: unknown) {}
  open(): void {}
  close(): void {}
}

export class Notice {
  messageEl = document.createElement('div')
  hidden = false

  constructor(
    public message: string,
    public duration?: number,
  ) {
    NOTICES.push(this)
  }

  hide(): void {
    this.hidden = true
  }
}

// What a test reads back, since Obsidian's own notices have no other handle.
export const NOTICES: Notice[] = []

export class Setting {
  // createDiv is Obsidian's own extension of HTMLElement, which happy-dom lacks.
  readonly settingEl = Object.assign(document.createElement('div'), {
    createDiv: () => this.settingEl.appendChild(document.createElement('div')),
  })

  constructor(public containerEl: HTMLElement) {}
  addButton(): this {
    return this
  }
  setClass(cls: string): this {
    this.settingEl.classList.add(cls)
    return this
  }
}

export class MarkdownView {
  file: TFile | null = null
  editor!: Editor
  // TextFileView's flush, which the locator calls on the view it found.
  async save(): Promise<void> {}
}

export type Editor = {
  getValue(): string
  replaceRange(text: string, from: EditorPosition, to: EditorPosition): void
  getCursor(): EditorPosition
  setCursor(pos: EditorPosition): void
  scrollIntoView(range: { from: EditorPosition; to: EditorPosition }, center?: boolean): void
}

export interface ListedFiles {
  files: string[]
  folders: string[]
}

export interface DataAdapter {
  list(normalizedPath: string): Promise<ListedFiles>
  read(normalizedPath: string): Promise<string>
}

export type App = Record<string, unknown>
export type WorkspaceLeaf = Record<string, unknown>

export interface Command {
  id: string
  name: string
  checkCallback?(checking: boolean): boolean | void
}

export interface MarkdownFileInfo {
  editor?: Editor
}

export interface Workspace {
  getActiveFile(): TFile | null
  getLeavesOfType(type: string): unknown[]
  activeEditor: MarkdownFileInfo | null
}

export interface Vault {
  getMarkdownFiles(): TFile[]
  cachedRead(file: TFile): Promise<string>
  getAbstractFileByPath(path: string): TAbstractFile | null
  getFileByPath(path: string): TFile | null
  getFolderByPath(path: string): TFolder | null
}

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

// What a test reads back, since a registered icon has no other handle.
export const REGISTERED_ICONS = new Map<string, string>()

export function addIcon(iconId: string, svgContent: string): void {
  REGISTERED_ICONS.set(iconId, svgContent)
}
