// fallow-ignore-file unused-class-member
// Production calls these members through the WorkspaceLeaf this fake is cast to (D14).
import { Editor, MarkdownView, TFile } from 'obsidian'

// What a leaf tells the tabs holding it.
export interface LeafListener {
  recordLoad(path: string): void
  recordSave(path: string): void
}

// One markdown tab, in the two states Obsidian 1.7.2 puts it in. A deferred
// leaf's view is a stand-in holding neither file nor editor, and loading it
// replaces that view in place rather than handing back a new leaf.
export class FakeMarkdownLeaf {
  view: unknown
  // TextFileView's flush, counted rather than performed: what a test asserts is
  // that the save reached a view at all, which a deferred leaf denied it.
  saves = 0

  constructor(
    readonly path: string,
    private editor: Editor,
    private deferred: boolean,
    private listener: LeafListener,
  ) {
    this.view = deferred ? {} : this.loadedView()
  }

  get isDeferred(): boolean {
    return this.deferred
  }

  loadIfDeferred(): Promise<void> {
    this.listener.recordLoad(this.path)
    if (!this.deferred) return Promise.resolve()
    this.deferred = false
    this.view = this.loadedView()
    return Promise.resolve()
  }

  // A real MarkdownView, since the locator checks instanceof rather than
  // casting: a plain object would pass the fake and fail the plugin.
  private loadedView(): MarkdownView {
    const view = new MarkdownView(null as never)
    view.file = { path: this.path } as TFile
    view.editor = this.editor
    view.save = () => {
      this.saves += 1
      this.listener.recordSave(this.path)
      return Promise.resolve()
    }
    return view
  }
}
