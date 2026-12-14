import { TFile } from './files'

export interface EditorPosition {
  line: number
  ch: number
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

export interface MarkdownFileInfo {
  editor?: Editor
}
