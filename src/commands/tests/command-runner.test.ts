import { beforeEach, describe, expect, it } from 'vitest'
import { App } from 'obsidian'
import { ObsidianCommandRunner } from '../obsidian-command-runner'
import { ObsidianCommandCatalogue } from '../obsidian-command-catalogue'
import { ObsidianCommandRegistry } from '../obsidian-command-registry'
import { AllowList } from '../allow-list'
import { FakeCommandRegistry } from '../../testUtils/fake-command-registry'
import { FakeWorkspace } from '../../testUtils/obsidian/fake-workspace'
import { OpenedNoteWait } from '../opened-note-wait'

describe('ObsidianCommandRunner', () => {
  let registry: FakeCommandRegistry
  let workspace: FakeWorkspace

  beforeEach(() => {
    registry = new FakeCommandRegistry().withCommand('daily-notes:goto-today', 'Open today')
    workspace = new FakeWorkspace('note.md')
  })

  const appOf = (): App =>
    ({ ...registry.asApp(), workspace: workspace.asWorkspace() }) as unknown as App

  const runnerOf = (...entries: string[]) => {
    const app = appOf()
    const commandRegistry = new ObsidianCommandRegistry(app)
    return new ObsidianCommandRunner(
      app,
      new ObsidianCommandCatalogue(commandRegistry, new AllowList(entries)),
      new OpenedNoteWait(app, 30),
      commandRegistry,
    )
  }

  describe('when the id is outside the catalogue', () => {
    it('returns a refusal naming the id when the id is not allowed', async () => {
      const outcome = await runnerOf('daily-notes:*').run('file-explorer:delete-file')

      expect(outcome).toMatchObject({
        message: expect.stringContaining(
          'file-explorer:delete-file is not an allowed command in this vault',
        ),
      })
    })

    // A model that sent a whole prompt line rather than the id reads "not
    // allowed" as the command being unavailable, and gives up on a command the
    // vault does allow.
    it('names the ids that can be run, so a mistyped id is recoverable', async () => {
      const outcome = await runnerOf('daily-notes:*').run('file-explorer:delete-file')

      expect(outcome).toMatchObject({
        message: expect.stringContaining('the ids you can run are daily-notes:goto-today'),
      })
    })

    it('never calls the registry when the id is not allowed', async () => {
      await runnerOf('daily-notes:*').run('file-explorer:delete-file')

      expect(registry.executed).toEqual([])
    })
  })

  describe('when the command opens a note', () => {
    beforeEach(() => {
      registry.executeCommandById = (id: string) => {
        registry.executed.push(id)
        workspace.finishesOpening('Journal/2026-09-02.md')
        return true
      }
    })

    it('reports the opened path when the active note changes', async () => {
      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome).toMatchObject({ value: { openedPath: 'Journal/2026-09-02.md' } })
    })

    it('rebinds when the active note changes', async () => {
      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome.hasFailed() ? null : outcome.value.rebinds()).toBe(true)
    })

    it('names the new note in the tool result when the active note changes', async () => {
      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome.hasFailed() ? '' : outcome.value.descriptionForModel(true)).toBe(
        'ran Open today; the session is now editing Journal/2026-09-02.md',
      )
    })
  })

  describe('when the command opens no note', () => {
    it('does not rebind when the active note is unchanged', async () => {
      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome.hasFailed() ? null : outcome.value.rebinds()).toBe(false)
    })

    it('says a retry changes nothing, so the model tries another way instead', async () => {
      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome.hasFailed() ? '' : outcome.value.descriptionForModel(true)).toBe(
        'ran Open today; it opened no note, so nothing changed. Running it again will do the same; edit the note you are on, or reach another one a different way',
      )
    })

    it('does not rebind when no note is active after the run', async () => {
      registry.executeCommandById = (id: string) => {
        registry.executed.push(id)
        workspace.opens(null)
        return true
      }

      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome.hasFailed() ? null : outcome.value.rebinds()).toBe(false)
    })
  })

  describe('when the note opens after the command returns', () => {
    it('reports the opened path when the open lands late', async () => {
      registry.executeCommandById = (id: string) => {
        registry.executed.push(id)
        window.setTimeout(() => workspace.finishesOpening('Journal/2026-09-02.md'), 20)
        return true
      }

      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome).toMatchObject({ value: { openedPath: 'Journal/2026-09-02.md' } })
    })

    it('opens nothing when no note ever opens', async () => {
      const outcome = await runnerOf('daily-notes:*').run('daily-notes:goto-today')

      expect(outcome.hasFailed() ? null : outcome.value.rebinds()).toBe(false)
    })
  })
})
