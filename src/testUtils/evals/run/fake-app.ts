import { App, MarkdownView } from 'obsidian'
import { FakeVault } from '../../obsidian/fake-vault'
import { FakeWorkspace } from '../../obsidian/fake-workspace'
import { FakeCommandRegistry } from '../../fake-command-registry'
import { FakeMarkdownLeaf } from '../../obsidian/fake-markdown-leaf'
import { PositionConverter } from '../../../engine'
import { DeclaredCommand, EvalCase } from '../case/eval-case'
import { DailyNotesSettings } from '../vault/daily-notes-settings'
import { SampleNote } from '../vault/sample-vault'

const DAILY_NOTES_ID = 'daily-notes'
const DAILY_NOTES_NAME = "Daily notes: Open today's daily note"

// The App one run's PluginScope is built over: a fresh vault from the
// snapshot, the target open and in front, and the case's commands registered.
export class FakeApp {
  private readonly commands = new FakeCommandRegistry()
  private readonly createdByCommands: string[] = []

  private constructor(
    readonly vault: FakeVault,
    readonly workspace: FakeWorkspace,
    private readonly nowFn: () => Date,
  ) {}

  // eslint-disable-next-line max-params -- The vault's parts, which its tests build one at a time
  static forCase(
    notes: ReadonlyMap<string, SampleNote>,
    evalCase: EvalCase,
    nowFn: () => Date,
    dailyNotes: DailyNotesSettings,
    configFiles: ReadonlyMap<string, string> = new Map(),
  ): FakeApp {
    const vault = new FakeVault(() => nowFn().getTime())
    notes.forEach((note, path) => vault.withNote(path, note.content, note.mtime))
    configFiles.forEach((source, name) => vault.withConfigFile(name, source))
    const app = new FakeApp(vault, new FakeWorkspace(), nowFn)
    vault.backing(app.workspace)
    app.openTarget(evalCase)
    app.registerDailyNotes(dailyNotes)
    evalCase.commands.forEach((command) => app.registerDeclared(command))
    return app
  }

  asApp(): App {
    return {
      ...this.commands.asApp(),
      vault: this.vault.asVault(),
      workspace: this.workspace.asWorkspace(),
      metadataCache: this.vault.asMetadataCache(),
    } as unknown as App
  }

  // Stands in for autosave, which the turn does not wait for.
  async saveOpenEditors(): Promise<void> {
    const leaves = this.workspace.getLeavesOfType('markdown') as FakeMarkdownLeaf[]
    const views = leaves.map((leaf) => leaf.view).filter((view) => view instanceof MarkdownView)
    await Promise.all(views.map((view) => view.save()))
  }

  getNotes(): ReadonlyMap<string, string> {
    return new Map(
      this.vault.getMarkdownFiles().map((file) => [file.path, this.vault.contentOf(file.path)]),
    )
  }

  // A note a command made is a change the case did not ask the model for.
  getNotesCreatedByCommands(): readonly string[] {
    return this.createdByCommands
  }

  private openTarget(evalCase: EvalCase): void {
    if (evalCase.target === null) return
    this.showNote(evalCase.target)
    if (evalCase.editorText !== null) this.typeOver(evalCase.target, evalCase.editorText)
  }

  // Through the editor, so the text is unsaved: the file keeps what it held.
  private typeOver(path: string, text: string): void {
    const editor = this.workspace.isLookingAt(path).activeEditor?.editor
    if (!editor) return
    const end = PositionConverter.offsetToPos(editor.getValue(), editor.getValue().length)
    editor.replaceRange(text, { line: 0, ch: 0 }, end)
  }

  private showNote(path: string): void {
    this.workspace.finishesOpening(path)
    this.workspace.isLookingAt(path)
  }

  private registerDailyNotes(dailyNotes: DailyNotesSettings): void {
    this.commands.withCommandEffect(DAILY_NOTES_ID, DAILY_NOTES_NAME, () => {
      const path = dailyNotes.getNotePathFor(this.nowFn())
      if (!this.vault.getFileByPath(path))
        this.createNote(path, this.buildDailyNote(dailyNotes, path))
      this.showNote(path)
    })
  }

  private buildDailyNote(dailyNotes: DailyNotesSettings, path: string): string {
    const template = dailyNotes.getTemplatePath()
    const templateText = template === null ? '' : this.vault.contentOf(template)
    return dailyNotes.buildNoteText(
      templateText,
      path.slice(path.lastIndexOf('/') + 1, -'.md'.length),
    )
  }

  private registerDeclared(command: DeclaredCommand): void {
    this.commands.withCommandEffect(command.id, command.name, () => {
      if (command.creates !== null && !this.vault.getFileByPath(command.opens))
        this.createNote(command.opens, command.creates)
      this.showNote(command.opens)
    })
  }

  private createNote(path: string, content: string): void {
    this.createdByCommands.push(path)
    this.vault.withNote(path, content, this.nowFn().getTime())
  }
}
