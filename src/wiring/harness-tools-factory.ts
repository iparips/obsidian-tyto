import {
  NoteEditor,
  TargetNoteWriter,
  HarnessToolsService,
  WorkspaceNoteLocator,
  SearchToolsService,
  DateToolService,
} from '../engine'
import { DailyNoteFinder, NoteGlob, NoteGrep, TagReader, NoteReader } from '../search'
import {
  AllowList,
  ObsidianCommandCatalogue,
  ObsidianCommandRegistry,
  ObsidianCommandRunner,
  OpenedNoteWait,
} from '../commands'
import { PluginScope } from './plugin-scope'

// The tools that read the vault and run commands. They hold nothing of a
// session, so every engine gets fresh ones from the plugin scope.
export class HarnessToolsFactory {
  constructor(
    private scope: PluginScope,
    private nowFn: () => Date,
  ) {}

  buildHarnessTools(): HarnessToolsService {
    const app = this.scope.app
    const registry = new ObsidianCommandRegistry(app)
    const catalogue = new ObsidianCommandCatalogue(
      registry,
      new AllowList(this.scope.settings.commandAllowList),
    )
    return new HarnessToolsService(
      new ObsidianCommandRunner(app, catalogue, new OpenedNoteWait(app), registry),
      new NoteReader(app.vault),
      catalogue,
      () => this.scope.settings.searchEnabled,
      this.buildSearchTools(),
      new DateToolService(this.nowFn, new DailyNoteFinder(app.vault)),
      this.buildTargetNoteWriter(),
    )
  }

  // Stateless, like the locator it holds: it reads the workspace and the vault
  // on each call rather than remembering either.
  buildTargetNoteWriter(): TargetNoteWriter {
    return new TargetNoteWriter(
      new NoteEditor(),
      this.buildNoteLocator(),
      this.scope.app.vault,
      this.scope.app.workspace,
    )
  }

  // Holds only the app and reads the workspace on each call, so a second one
  // answers the same as the first.
  buildNoteLocator(): WorkspaceNoteLocator {
    return new WorkspaceNoteLocator(this.scope.app)
  }

  private buildSearchTools(): SearchToolsService {
    return new SearchToolsService(
      new NoteGlob(this.scope.app.vault),
      new NoteGrep(this.scope.app.vault),
      new TagReader(this.scope.app.vault, this.scope.app.metadataCache),
      () => this.scope.settings.skillsPath,
      this.nowFn,
    )
  }
}
