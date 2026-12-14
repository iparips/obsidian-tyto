import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { aToolCall, aToolTurn } from '../../testUtils/builders'
import { HarnessEngineFixture } from '../../testUtils/engine/harness-engine-fixture'

// The sequence the provider rejects: a tool result must follow the assistant
// message that called it, so anything appended between the two ends the turn.

describe('EditEngine', () => {
  let f: HarnessEngineFixture

  beforeEach(() => {
    vi.clearAllMocks()
    f = new HarnessEngineFixture()
  })

  describe('when the turn greps for a phrase', () => {
    beforeEach(() => {
      f.vault.withNote('Quotes/roofing.md', 'the roofing quote came to 12k')
    })

    it('names the note and its excerpt when a grep finds a phrase', async () => {
      f.respondsWith(aToolTurn(aToolCall('grep_notes', { pattern: 'roofing' })))

      await f.engineOf().processUtterance('what did I write about roofing')

      const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[0]).toMatchObject({
        content: 'Quotes/roofing.md (1 match): the roofing quote came to 12k\nmatching tags: none',
      })
      expect(results[0].isRefusal()).toBe(false)
    })

    it('answers a question about the vault from what a grep returned', async () => {
      f.respondsWith(
        aToolTurn(aToolCall('grep_notes', { pattern: 'roofing' })),
        aToolTurn(
          aToolCall('answer_from_search', {
            answer: 'The roofing quote was 12k.',
            sources: ['Quotes/roofing.md'],
          }),
        ),
      )

      await f.engineOf().processUtterance('what did I write about the roofing quote')

      expect(f.answers).toEqual([
        { text: 'The roofing quote was 12k.', sources: ['Quotes/roofing.md'] },
      ])
    })

    it('reads the note a grep held when the model follows it with a read', async () => {
      f.respondsWith(
        aToolTurn(aToolCall('grep_notes', { pattern: 'roofing', paths_only: true })),
        aToolTurn(aToolCall('read_note', { paths: ['Quotes/roofing.md'] })),
      )

      await f.engineOf().processUtterance('find the roofing note and read it')

      const results = f.completeFn.mock.calls[2][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[1]).toMatchObject({
        content:
          'Contents of Quotes/roofing.md (this line is not part of the note):\nthe roofing quote came to 12k',
      })
    })
  })

  describe('when the turn reads a note', () => {
    it('returns the full contents when read_note names a note', async () => {
      f.vault.withNote('Quotes/roofing.md', 'the roofing quote came to 12k')
      f.respondsWith(aToolTurn(aToolCall('read_note', { paths: ['Quotes/roofing.md'] })))

      await f.engineOf().processUtterance('read the roofing note')

      const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[0]).toMatchObject({
        content:
          'Contents of Quotes/roofing.md (this line is not part of the note):\nthe roofing quote came to 12k',
      })
    })

    it('does not move the target when read_note names a note', async () => {
      f.vault.withNote('Quotes/roofing.md', 'the roofing quote came to 12k')
      f.respondsWith(aToolTurn(aToolCall('read_note', { paths: ['Quotes/roofing.md'] })))

      await f.engineOf().processUtterance('read the roofing note')

      expect(f.sessions.targetNote()).toBe('note.md')
    })
  })

  describe('when the vault allows no commands and disables search', () => {
    // NFR8: no command or search tool leaks into a vault that disabled both.
    // The edit tools are not frozen by it, and write_note joins them.
    it('offers the edit tools alone when neither flow is available', async () => {
      f.respondsWith()

      await f.engineOf([], false).processUtterance('edit')

      expect(f.completeFn.mock.calls[0][1].schemas.map((schema) => schema.name)).toEqual([
        'replace_text',
        'insert_text',
        'insert_at',
        'write_note',
        'load_skill',
      ])
    })
  })

  // A markdown note the command opened is writable whether or not its editor
  // has mounted: the write goes through the vault (D5). The target still moves,
  // which is what the retry needs.
  describe('when the model calls a tool that does not exist', () => {
    const REASONING = 'I should add the item under the heading the user named'

    const resultsOf = (callIndex: number) =>
      f.completeFn.mock.calls[callIndex][0].filter((m: ChatMessage) => m.isToolResult())

    it('names the tools that may be called', async () => {
      f.respondsWith(aToolTurn(aToolCall(REASONING, {})))

      await f.engineOf().processUtterance('add an item')

      expect(resultsOf(1)[0].content).toContain('the tools you may call are')
    })

    it('names the call it stopped, so the model reads which one was refused', async () => {
      f.respondsWith(aToolTurn(aToolCall('goto_next_note', {})))

      await f.engineOf().processUtterance('add an item')

      expect(resultsOf(1)[0].content).toContain('no tool named "goto_next_note"')
    })

    it('truncates a name too long to be one, rather than echoing the blob', async () => {
      f.respondsWith(aToolTurn(aToolCall(REASONING, {})))

      await f.engineOf().processUtterance('add an item')

      expect(resultsOf(1)[0].content).not.toContain(REASONING)
    })

    it('publishes a refused step, so a turn stalled on it says why', async () => {
      f.respondsWith(aToolTurn(aToolCall(REASONING, {})))

      await f.engineOf().processUtterance('add an item')

      expect(f.steps.filter((step) => step.startsWith('Refused'))).toHaveLength(1)
    })

    it('reaches the edit tool not at all, so the note is untouched', async () => {
      f.respondsWith(aToolTurn(aToolCall(REASONING, {})))

      await f.engineOf().processUtterance('add an item')

      expect(f.editor.content).toBe('# Budget\n\nbody')
    })

    it('runs no command, so the harness tools are never reached', async () => {
      f.respondsWith(aToolTurn(aToolCall(REASONING, {})))

      await f.engineOf().processUtterance('add an item')

      expect(f.registry.executed).toEqual([])
    })

    describe('when a valid edit shares the batch', () => {
      const aBatch = () =>
        aToolTurn(
          aToolCall(REASONING, {}),
          aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
        )

      it('applies the edit, since one bad name refuses only itself', async () => {
        f.respondsWith(aBatch())

        await f.engineOf().processUtterance('rename the heading')

        expect(f.editor.content).toBe('# Costs\n\nbody')
      })

      it('refuses the unknown name rather than the edit beside it', async () => {
        f.respondsWith(aBatch())

        await f.engineOf().processUtterance('rename the heading')

        expect(resultsOf(1)[0].content).toContain('no tool named')
      })
    })
  })

  describe('when search is turned off', () => {
    it('refuses a glob when search is disabled in settings', async () => {
      f.respondsWith(aToolTurn(aToolCall('glob_notes', { pattern: 'Quotes/*.md' })))

      await f.engineOf(['daily-notes:*'], false).processUtterance('what did I write')

      const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[0]).toMatchObject({
        content: 'searching the vault is turned off in settings',
      })
    })

    // Three refusals in one turn read as one repeated failure unless the panel
    // says which call each of them stopped.
    it('names the refused tool in the step, not just the reason', async () => {
      f.respondsWith(aToolTurn(aToolCall('glob_notes', { pattern: 'Quotes/*.md' })))

      await f.engineOf(['daily-notes:*'], false).processUtterance('what did I write')

      expect(f.steps).toContain('Refused glob_notes: searching the vault is turned off in settings')
    })

    // Dispatched before the harness tools, so the refusal has to be restated
    // there: the schema dropping it is never the only thing keeping it away.
    it('refuses an answer when search is disabled in settings', async () => {
      f.respondsWith(
        aToolTurn(aToolCall('answer_from_search', { answer: 'It was 12k.', sources: [] })),
      )

      await f.engineOf(['daily-notes:*'], false).processUtterance('what did I write')

      const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[0]).toMatchObject({
        content: 'searching the vault is turned off in settings',
      })
    })

    it('publishes no answer when search is disabled in settings', async () => {
      f.respondsWith(
        aToolTurn(aToolCall('answer_from_search', { answer: 'It was 12k.', sources: [] })),
      )

      await f.engineOf(['daily-notes:*'], false).processUtterance('what did I write')

      expect(f.answers).toEqual([])
    })
  })
})
