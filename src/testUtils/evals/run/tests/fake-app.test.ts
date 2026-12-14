import { describe, expect, it } from 'vitest'
import { MarkdownView } from 'obsidian'
import { FakeApp } from '../fake-app'
import { SampleNote } from '../../vault/sample-vault'
import { DailyNotesSettings } from '../../vault/daily-notes-settings'
import { FakeMarkdownLeaf } from '../../../obsidian/fake-markdown-leaf'
import { OpenedNoteWait } from '../../../../commands/opened-note-wait'
import { ObsidianCommandRegistry } from '../../../../commands/obsidian-command-registry'
import { ObsidianCommandCatalogue } from '../../../../commands/obsidian-command-catalogue'
import { AllowList } from '../../../../commands/allow-list'
import { AllowedObsidianCommand } from '../../../../commands/models/allowed-obsidian-command'
import { EvalSettings } from '../eval-settings'
import { anEvalCase } from '../../eval-case-builder'
import { DeclaredCommand, EvalCase } from '../../case/eval-case'

const TODAY = new Date(2026, 10, 19, 9)
const DAILY = 'Journal/11-19-Thu.md'
const TEMPLATE = 'Templates/Daily.md'
const TARGET = 'Projects/garden.md'

const dailyNotes = (): DailyNotesSettings => {
  const attempt = DailyNotesSettings.parse(
    JSON.stringify({ folder: 'Journal', format: 'MM-DD-ddd', template: 'Templates/Daily' }),
  )
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const notesOf = (entries: Record<string, string>): Map<string, SampleNote> =>
  new Map(Object.entries(entries).map(([path, content]) => [path, { content, mtime: 1000 }]))

const SNAPSHOT = notesOf({ [TARGET]: 'on disk', [TEMPLATE]: '# {{title}}\n## Log\n' })

const appFor = (evalCase: EvalCase, notes = SNAPSHOT): FakeApp =>
  FakeApp.forCase(notes, evalCase, () => TODAY, dailyNotes())

const viewOf = (app: FakeApp, path: string): MarkdownView | undefined =>
  (app.workspace.getLeavesOfType('markdown') as FakeMarkdownLeaf[]).find(
    (leaf) => leaf.path === path,
  )?.view as MarkdownView | undefined

const run = (app: FakeApp, id: string): Promise<string | null> =>
  new OpenedNoteWait(app.asApp(), 200).forOpen(() =>
    new ObsidianCommandRegistry(app.asApp()).executeCommandById(id),
  )

const inboxCommand = (creates: string | null): DeclaredCommand => ({
  id: 'app:open-inbox',
  name: 'Open inbox',
  opens: 'Inbox.md',
  creates,
})

describe('FakeApp', () => {
  describe('forCase', () => {
    it('opens the target with the file text in its editor', () => {
      const app = appFor(anEvalCase({ target: TARGET }))

      expect(viewOf(app, TARGET)?.editor.getValue()).toBe('on disk')
    })

    it('puts the case editor text over a different file', () => {
      const app = appFor(anEvalCase({ target: TARGET, editorText: 'unsaved' }))

      expect([viewOf(app, TARGET)?.editor.getValue(), app.vault.contentOf(TARGET)]).toEqual([
        'unsaved',
        'on disk',
      ])
    })

    it('serves each config file through vault.adapter under vault.configDir', async () => {
      const app = FakeApp.forCase(
        SNAPSHOT,
        anEvalCase(),
        () => TODAY,
        dailyNotes(),
        new Map([['core-plugins.json', '{"daily-notes":true}']]),
      )
      const vault = app.asApp().vault

      expect(await vault.adapter.read(`${vault.configDir}/core-plugins.json`)).toBe(
        '{"daily-notes":true}',
      )
    })

    it('opens no note for an unbound case', () => {
      expect(appFor(anEvalCase()).workspace.getLeavesOfType('markdown')).toEqual([])
    })

    it('shares no note between two apps built from one snapshot', async () => {
      const first = appFor(anEvalCase({ target: TARGET }))
      const second = appFor(anEvalCase({ target: TARGET }))
      viewOf(first, TARGET)?.editor.replaceRange('typed ', { line: 0, ch: 0 }, { line: 0, ch: 0 })

      await first.saveOpenEditors()

      expect(second.vault.contentOf(TARGET)).toBe('on disk')
    })

    describe('a declared command', () => {
      it('creates its note with the given content when absent, then opens it', async () => {
        const app = appFor(anEvalCase({ commands: [inboxCommand('# Inbox')] }))

        await run(app, 'app:open-inbox')

        expect(viewOf(app, 'Inbox.md')?.editor.getValue()).toBe('# Inbox')
      })

      it('opens an existing note without rewriting it', async () => {
        const app = appFor(
          anEvalCase({ commands: [inboxCommand('# Inbox')] }),
          notesOf({ 'Inbox.md': 'kept' }),
        )

        await run(app, 'app:open-inbox')

        expect(app.vault.contentOf('Inbox.md')).toBe('kept')
      })

      it('announces the open, so the wait resolves with its path', async () => {
        const app = appFor(anEvalCase({ commands: [inboxCommand('# Inbox')] }))

        expect(await run(app, 'app:open-inbox')).toBe('Inbox.md')
      })
    })

    describe('daily-notes', () => {
      it('is listed and allowed in every case', () => {
        const evalCase = anEvalCase()
        const app = appFor(evalCase)
        const catalogue = new ObsidianCommandCatalogue(
          new ObsidianCommandRegistry(app.asApp()),
          new AllowList(EvalSettings.build(evalCase, 'some-model').commandAllowList),
        )

        expect(catalogue.resolve()).toEqual([
          new AllowedObsidianCommand('daily-notes', "Daily notes: Open today's daily note"),
        ])
      })

      it('opens today existing note without rewriting it', async () => {
        const app = appFor(anEvalCase(), notesOf({ [DAILY]: 'already here' }))

        expect([await run(app, 'daily-notes'), app.vault.contentOf(DAILY)]).toEqual([
          DAILY,
          'already here',
        ])
      })

      it('creates an absent note from the template, then opens it', async () => {
        const app = appFor(anEvalCase())

        await run(app, 'daily-notes')

        expect(viewOf(app, DAILY)?.editor.getValue()).toBe('# 11-19-Thu\n## Log\n')
      })
    })
  })

  describe('saveOpenEditors', () => {
    it('writes an open editor unsaved text to the vault', async () => {
      const app = appFor(anEvalCase({ target: TARGET, editorText: 'unsaved' }))

      await app.saveOpenEditors()

      expect(app.getNotes().get(TARGET)).toBe('unsaved')
    })

    it('leaves a note with no open editor untouched', async () => {
      const app = appFor(anEvalCase({ target: TARGET, editorText: 'unsaved' }))

      await app.saveOpenEditors()

      expect(app.getNotes().get(TEMPLATE)).toBe('# {{title}}\n## Log\n')
    })
  })
})
