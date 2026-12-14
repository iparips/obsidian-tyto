import { App } from 'obsidian'
import { ToolCatalogue } from '../../engine/tools/schemas/tool-catalogue'
import { ToolSchema } from '../../model'
import { HarnessToolsService } from '../../engine/tools/harness-tools-service'
import { SearchToolsService } from '../../engine/tools/search-tools-service'
import { DateToolService } from '../../engine/tools/date-tool-service'
import { TargetNoteWriter } from '../../engine/note-editing/target-note-writer'
import { ObsidianCommandRunner } from '../../commands/obsidian-command-runner'
import { OpenedNoteWait } from '../../commands/opened-note-wait'
import { ObsidianCommandCatalogue } from '../../commands/obsidian-command-catalogue'
import { ObsidianCommandRegistry } from '../../commands/obsidian-command-registry'
import { AllowList } from '../../commands/allow-list'
import { NoteGlob } from '../../search/note-glob'
import { NoteGrep } from '../../search'
import { TagReader } from '../../search/tag-reader'
import { NoteReader } from '../../search/note-reader'
import { DailyNoteFinder } from '../../search/daily-notes/daily-note-finder'
import { FakeVault } from '../obsidian/fake-vault'

// What a test may vary about the tools a turn offers. Each defaults to what
// most tests pass, so a test states only the one its assertion reads.
export interface HarnessOptions {
  vault?: FakeVault
  app?: App
  searchEnabled?: boolean
  skillsPathFn?: () => string
  nowFn?: () => Date
  targetNoteWriter?: TargetNoteWriter | null
  allowList?: string[]
  commandWaitMs?: number
  dailyNoteFinder?: DailyNoteFinder | null
}

const harnessDefaults = (): Required<HarnessOptions> => ({
  vault: new FakeVault(),
  app: {} as App,
  searchEnabled: true,
  skillsPathFn: () => '',
  nowFn: () => new Date(),
  targetNoteWriter: null,
  allowList: [],
  commandWaitMs: 30,
  dailyNoteFinder: null,
})

// The tools wired the way EngineFactory wires them, over a fake vault and app.
export const aHarness = (options: HarnessOptions = {}): HarnessToolsService => {
  const parts: Required<HarnessOptions> = { ...harnessDefaults(), ...options }
  const catalogue = new ObsidianCommandCatalogue(
    new ObsidianCommandRegistry(parts.app),
    new AllowList(parts.allowList),
  )
  return new HarnessToolsService(
    aCommandRunner(parts, catalogue),
    new NoteReader(parts.vault.asVault()),
    catalogue,
    parts.searchEnabled,
    aSearchToolsService(parts),
    new DateToolService(parts.nowFn, parts.dailyNoteFinder),
    parts.targetNoteWriter,
  )
}

const aCommandRunner = (
  parts: Required<HarnessOptions>,
  catalogue: ObsidianCommandCatalogue,
): ObsidianCommandRunner =>
  new ObsidianCommandRunner(
    parts.app,
    catalogue,
    new OpenedNoteWait(parts.app, parts.commandWaitMs),
    new ObsidianCommandRegistry(parts.app),
  )

const aSearchToolsService = (parts: Required<HarnessOptions>): SearchToolsService =>
  new SearchToolsService(
    new NoteGlob(parts.vault.asVault()),
    new NoteGrep(parts.vault.asVault()),
    new TagReader(parts.vault.asVault(), parts.vault.asMetadataCache()),
    parts.skillsPathFn,
    parts.nowFn,
  )

export const noHarness = (): HarnessToolsService => aHarness({ searchEnabled: false })

// Search on, over the given vault, for a test that drives a lookup tool
// through a whole turn rather than only the edit tools.
export const aSearchingHarness = (vault: FakeVault): HarnessToolsService => aHarness({ vault })

// The schemas a turn defining no skills is offered, as ModelService builds them.
export const offeredSchemasOf = (tools: HarnessToolsService): readonly ToolSchema[] =>
  ToolCatalogue.offer(tools.buildCapabilities([])).schemas
