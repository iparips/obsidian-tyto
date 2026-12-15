import { TAbstractFile, TFile, TFolder } from './files'
import { MarkdownFileInfo } from './markdown-view'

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
  icon?: string
  callback?(): unknown
  checkCallback?(checking: boolean): boolean | void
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
