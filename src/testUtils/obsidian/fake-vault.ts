// fallow-ignore-file unused-class-member
// Production calls these members through the Vault this fake is cast to (D14).
import {
  CachedMetadata,
  DataAdapter,
  MetadataCache,
  TagCache,
  TFile,
  TFolder,
  Vault,
} from 'obsidian'
import { FakeAdapter } from './fake-adapter'
import { FakeNoteLocator } from '../fake-note-locator'
import { FakeWorkspace } from './fake-workspace'
import { NoteMetadataParser } from '../metadata/note-metadata-parser'

interface FakeNote {
  content: string
  mtime: number
  // Null until withTags states them; the cache then parses the note's text.
  tags: string[] | null
}

// Backs the search tests: notes keyed by path, each with a modification time a
// test can set, which is what makes the recency filter assertable.
export class FakeVault {
  readonly reads: string[] = []
  private readonly notes = new Map<string, FakeNote>()
  private readonly vanishing = new Set<string>()
  private readonly unindexed = new Set<string>()
  private backingWorkspace: FakeWorkspace | null = null
  private readonly configFiles = new FakeAdapter()
  // Mutable through withConfigDir alone, so one test can read a vault whose config folder is not .obsidian.
  configDir = '.obsidian'

  // The clock a write stamps its mtime with, so a run can pin it.
  constructor(private nowFn: () => number = () => Date.now()) {}

  asVault(): Vault {
    return this as unknown as Vault
  }

  // Shaped rather than implemented, as asVault is: the tag walk calls
  // getFileCache alone, where the real interface declares ten more.
  asMetadataCache(): MetadataCache {
    return { getFileCache: (file: TFile) => this.cacheOf(file.path) } as unknown as MetadataCache
  }

  get adapter(): DataAdapter {
    return this.configFiles.asAdapter()
  }

  // Each config file read, in order, so a test can count the settings reads.
  get configReads(): readonly string[] {
    return this.configFiles.reads
  }

  withConfigDir(dir: string): this {
    this.configDir = dir
    return this
  }

  withConfigFile(name: string, source: string): this {
    this.configFiles.withFile(`${this.configDir}/${name}`, source)
    return this
  }

  // core-plugins.json with daily-notes on, and daily-notes.json holding the format.
  withDailyNotesFormat(format: string): this {
    return this.withConfigFile(
      'core-plugins.json',
      JSON.stringify({ 'daily-notes': true }),
    ).withConfigFile('daily-notes.json', JSON.stringify({ format }))
  }

  withNote(path: string, content: string, mtime = Date.now()): this {
    this.notes.set(path, { content, mtime, tags: null })
    return this
  }

  // A note the vault lists and the cache has no entry for, which is what
  // Obsidian answers for a file it has not indexed yet.
  withUnindexedNote(path: string, content = ''): this {
    this.withNote(path, content)
    this.unindexed.add(path)
    return this
  }

  // A hashed tag is an inline one and a bare tag a frontmatter entry, which is
  // how each is written in a note, so a test states a frontmatter list the way
  // the vault holds it rather than saying which half of the cache it lands in.
  withTags(path: string, tags: readonly string[]): this {
    const note = this.notes.get(path) ?? { content: '', mtime: Date.now(), tags: null }
    this.notes.set(path, { ...note, tags: [...tags] })
    return this
  }

  // Null for a path this vault holds no note for, which is the entry Obsidian
  // answers for a file it has not indexed and the case TagReader must survive.
  // A note it does hold answers an entry with no tags rather than null.
  private cacheOf(path: string): CachedMetadata | null {
    const note = this.notes.get(path)
    if (!note || this.unindexed.has(path)) return null
    if (note.tags === null) return NoteMetadataParser.parse(note.content)
    return FakeVault.cacheOfStatedTags(note.tags)
  }

  private static cacheOfStatedTags(tags: readonly string[]): CachedMetadata {
    return {
      tags: tags.filter(FakeVault.isInline).map(FakeVault.tagCacheOf),
      frontmatter: { tags: tags.filter((tag) => !FakeVault.isInline(tag)) },
    }
  }

  // The position is what the real cache carries beside the tag, and nothing
  // reading this cares where in the note the tag sat.
  private static tagCacheOf(tag: string): TagCache {
    const at = { line: 0, col: 0, offset: 0 }
    return { tag, position: { start: at, end: at } }
  }

  private static isInline(tag: string): boolean {
    return tag.startsWith('#')
  }

  // A skill is a folder holding a SKILL.md, so naming the folder is what a test
  // varies and the file name is the convention it does not.
  withSkill(folder: string, source: string): this {
    return this.withNote(`${folder}/SKILL.md`, source)
  }

  // Readable once, then gone: the skill lists from its frontmatter and the
  // later body read fails, as when the file is deleted mid-turn.
  withSkillDeletedAfterListing(folder: string, source: string): this {
    const path = `${folder}/SKILL.md`
    this.vanishing.add(path)
    return this.withNote(path, source)
  }

  // A view that finished loading holds the file's text, which is what the
  // writer's trust test compares. Notes the test set itself are left alone, so
  // a disagreement it asked for survives. The save is wired the same way round,
  // since a flushed view writes its text to this vault.
  withLoadedNotes(locator: FakeNoteLocator): this {
    locator.openNotes().forEach((editor, path) => {
      if (!this.notes.has(path)) this.withNote(path, editor.getValue())
    })
    locator.savesWith((path, content) => this.withNote(path, content))
    return this
  }

  // Opens read the file, saves write it, and a vault write reloads a clean editor.
  backing(workspace: FakeWorkspace): this {
    this.backingWorkspace = workspace
    workspace.linkFiles(
      (path) => this.contentOf(path),
      (path, content) => this.withNote(path, content, this.nowFn()),
    )
    return this
  }

  getMarkdownFiles(): TFile[] {
    return [...this.notes.entries()].map(([path, note]) => FakeVault.fileOf(path, note))
  }

  cachedRead(file: TFile): Promise<string> {
    this.reads.push(file.path)
    const content = this.notes.get(file.path)?.content ?? ''
    if (this.vanishing.has(file.path)) this.notes.delete(file.path)
    return Promise.resolve(content)
  }

  getFileByPath(path: string): TFile | null {
    const note = this.notes.get(path)
    return note ? FakeVault.fileOf(path, note) : null
  }

  // Every folder a note's path implies, since a test states its notes rather
  // than the tree above them. Children are the folders directly beneath it.
  getFolderByPath(path: string): TFolder | null {
    const folders = this.folderPaths()
    if (!folders.has(path)) return null
    const children = [...folders]
      .filter((folder) => FakeVault.parentOf(folder) === path)
      .map((folder) => FakeVault.folderOf(folder))
    return FakeVault.folderOf(path, children)
  }

  // Shaped rather than constructed: the real TFolder takes no arguments, and
  // SkillRepository narrows on the prototype the mock's class supplies.
  private static folderOf(path: string, children: TFolder[] = []): TFolder {
    return Object.assign(Object.create(TFolder.prototype) as TFolder, { path, children })
  }

  private folderPaths(): Set<string> {
    return new Set([...this.notes.keys()].flatMap((path) => FakeVault.ancestorsOf(path)))
  }

  // Every folder above the path, outermost first; a leading slash names no folder.
  private static ancestorsOf(path: string): string[] {
    const segments = path.split('/').slice(0, -1)
    return segments
      .map((_segment, index) => segments.slice(0, index + 1).join('/'))
      .filter((folder) => folder !== '')
  }

  private static parentOf(path: string): string {
    const cut = path.lastIndexOf('/')
    return cut === -1 ? '' : path.slice(0, cut)
  }

  // The real one reads, modifies and saves atomically, which a test observes
  // only as the callback seeing what the note holds now.
  process(file: TFile, modifyFn: (data: string) => string): Promise<string> {
    const note = this.notes.get(file.path)
    if (!note) return Promise.resolve('')
    const content = modifyFn(note.content)
    this.notes.set(file.path, { ...note, content, mtime: this.nowFn() })
    this.backingWorkspace?.reloadIfClean(file.path, content)
    return Promise.resolve(content)
  }

  contentOf(path: string): string {
    return this.notes.get(path)?.content ?? ''
  }

  getAbstractFileByPath(path: string): TFile | null {
    const note = this.notes.get(path)
    return note ? FakeVault.fileOf(path, note) : null
  }

  private static fileOf(path: string, note: FakeNote): TFile {
    return {
      path,
      basename: path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/, ''),
      stat: { mtime: note.mtime },
    } as TFile
  }
}
