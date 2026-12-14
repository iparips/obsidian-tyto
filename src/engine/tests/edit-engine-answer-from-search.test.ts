import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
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

  describe('when the turn answers from a listing', () => {
    beforeEach(() => {
      f.vault.withNote('Quotes/roofing.md', 'the roofing quote came to 12k')
    })

    it('reports the answer with its sources when answer_from_search is called', async () => {
      f.respondsWith(
        aToolTurn(aToolCall('glob_notes', { pattern: 'Quotes/*.md' })),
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

    describe('when a source is not a path a tool returned', () => {
      const answerCiting = (source: string) =>
        f.respondsWith(
          aToolTurn(aToolCall('glob_notes', { pattern: 'Quotes/*.md' })),
          aToolTurn(aToolCall('answer_from_search', { answer: 'It was 12k.', sources: [source] })),
        )

      // The wikilink form the answer asks for drops the .md, and models carry it into sources.
      it('adds the .md to a returned path that lacks only that', async () => {
        answerCiting('Quotes/roofing')

        await f.engineOf().processUtterance('what did I write about the roofing quote')

        expect(f.answers).toEqual([{ text: 'It was 12k.', sources: ['Quotes/roofing.md'] }])
      })

      // GLM has sent sources as a nested list and as one JSON string; both once read as empty.
      it('refuses sources that are not a flat list of strings', async () => {
        f.respondsWith(
          aToolTurn(
            aToolCall('answer_from_search', { answer: 'It was 12k.', sources: [['note.md']] }),
          ),
        )

        await f.engineOf().processUtterance('what did I write about the roofing quote')

        const results = f.sessions.chatHistory().filter((message) => message.isToolResult())
        expect([f.answers, results[0].content]).toEqual([
          [],
          'sources must be a list of note paths, each its own string: ["a/one.md", "b/two.md"]. ' +
            'Answer again with it in that shape.',
        ])
        expect(results[0].isRefusal()).toBe(true)
      })

      // The open note reaches the model every step without a tool returning it.
      it('accepts the open note as a source', async () => {
        answerCiting('note.md')

        await f.engineOf().processUtterance('what did I write about the roofing quote')

        expect(f.answers).toEqual([{ text: 'It was 12k.', sources: ['note.md'] }])
      })

      it('refuses the answer, naming the source no tool returned', async () => {
        answerCiting('journalskills/Quotes/roofing.md')

        await f.engineOf().processUtterance('what did I write about the roofing quote')

        const results = f.sessions.chatHistory().filter((message) => message.isToolResult())
        expect([f.answers, results[1].content]).toEqual([
          [],
          'no note a search or read returned this session is at journalskills/Quotes/roofing.md. ' +
            'Give every source as the whole path a tool returned, .md included, and answer again.',
        ])
      })
    })

    it('applies no edit when the turn answers from a listing', async () => {
      f.respondsWith(
        aToolTurn(aToolCall('glob_notes', { pattern: 'Quotes/*.md' })),
        aToolTurn(
          aToolCall('answer_from_search', {
            answer: 'It was 12k.',
            sources: ['Quotes/roofing.md'],
          }),
        ),
      )

      await f.engineOf().processUtterance('what did I write about the roofing quote')

      expect(f.editor.content).toBe('# Budget\n\nbody')
    })

    it('says nothing matched when the glob finds nothing', async () => {
      f.respondsWith(aToolTurn(aToolCall('glob_notes', { pattern: 'Plumbing/*.md' })))

      await f.engineOf().processUtterance('what did I write about plumbing')

      const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[0]).toMatchObject({ content: 'no notes match Plumbing/*.md' })
    })

    const anAnswer = (answer: string, sources: string[] = []) =>
      aToolCall('answer_from_search', { answer, sources })

    const modelMessagesIn = (): string[] =>
      f.sessions
        .chatHistory()
        .filter((message) => message.apiRole() === 'assistant' && !message.hasToolCalls())
        .map((message) => message.content)

    describe('when the batch holds one answer', () => {
      it('ends the turn on the step that answered', async () => {
        f.respondsWith(aToolTurn(anAnswer('The roofing quote was 12k.')))

        const result = await f.engineOf().processUtterance('what was the roofing quote')

        expect(result.outcome).toEqual(Outcomes.success('The roofing quote was 12k.'))
      })

      it('makes no further model call', async () => {
        f.respondsWith(aToolTurn(anAnswer('The roofing quote was 12k.')))

        await f.engineOf().processUtterance('what was the roofing quote')

        expect(f.completeFn).toHaveBeenCalledTimes(1)
      })
    })

    describe('when the batch holds an answer and a later call', () => {
      it('runs the later call and appends its result', async () => {
        f.respondsWith(
          aToolTurn(anAnswer('It was 12k.'), aToolCall('glob_notes', { pattern: 'Quotes/*.md' })),
        )

        await f.engineOf().processUtterance('what was the roofing quote')

        const results = f.sessions.chatHistory().filter((message) => message.isToolResult())
        expect(results[1].content).toContain('Quotes/roofing.md')
      })

      it('ends the turn once the step is complete', async () => {
        f.respondsWith(
          aToolTurn(anAnswer('It was 12k.'), aToolCall('glob_notes', { pattern: 'Quotes/*.md' })),
        )

        const result = await f.engineOf().processUtterance('what was the roofing quote')

        expect(result.outcome).toEqual(Outcomes.success('It was 12k.'))
      })
    })

    describe('when the batch holds two answers', () => {
      it('publishes both answer blocks to the panel', async () => {
        f.respondsWith(aToolTurn(anAnswer('It was 12k.'), anAnswer('It was paid in March.')))

        await f.engineOf().processUtterance('what was the roofing quote')

        expect(f.answers.map((published) => published.text)).toEqual([
          'It was 12k.',
          'It was paid in March.',
        ])
      })

      it('appends the first answer to the history', async () => {
        f.respondsWith(aToolTurn(anAnswer('It was 12k.'), anAnswer('It was paid in March.')))

        await f.engineOf().processUtterance('what was the roofing quote')

        expect(modelMessagesIn().at(-1)).toBe('It was 12k.')
      })
    })

    describe('when the batch holds an answer and two identical refusals', () => {
      it('ends the turn with the answer, which is progress the refusals do not undo', async () => {
        f.respondsWith(
          aToolTurn(
            anAnswer('It was 12k.'),
            aToolCall('open_note', { path: 'elsewhere.md' }),
            aToolCall('open_note', { path: 'elsewhere.md' }),
          ),
        )

        const result = await f.engineOf().processUtterance('what was the roofing quote')

        expect(result.outcome).toEqual(Outcomes.success('It was 12k.'))
      })
    })

    // The GLM shape: two calls in one batch refused alike, before the model read either.
    describe('when one batch is refused twice for the same reason', () => {
      it('keeps the turn going so the model reads the refusal', async () => {
        f.respondsWith(
          aToolTurn(
            aToolCall('open_note', { path: 'elsewhere.md' }),
            aToolCall('open_note', { path: 'elsewhere.md' }),
          ),
        )

        const result = await f.engineOf().processUtterance('what was the roofing quote')

        expect(result.outcome).toEqual(Outcomes.success('done'))
      })
    })

    describe('when the batch holds no answer', () => {
      // Asked of the turn rather than of the call count: a glob that returned a
      // note is a turn the harness sends back to answer through the tool, so
      // the step after the glob is not the last one.
      it('keeps the turn going, as today', async () => {
        f.respondsWith(aToolTurn(aToolCall('glob_notes', { pattern: 'Quotes/*.md' })))

        await f.engineOf().processUtterance('what did I write about the roofing quote')

        expect(f.completeFn.mock.calls.length).toBeGreaterThan(1)
      })
    })

    describe('when the turn ends on its answer', () => {
      it('appends the answer text as a model message', async () => {
        f.respondsWith(aToolTurn(anAnswer('The roofing quote was 12k.')))

        await f.engineOf().processUtterance('what was the roofing quote')

        expect(modelMessagesIn().at(-1)).toBe('The roofing quote was 12k.')
      })

      it('appends no sources beside it', async () => {
        f.respondsWith(aToolTurn(anAnswer('The roofing quote was 12k.')))

        await f.engineOf().processUtterance('what was the roofing quote')

        expect(modelMessagesIn().at(-1)).not.toContain('Quotes/roofing.md')
      })

      it('moves no cursor, since the turn wrote nothing', async () => {
        f.respondsWith(aToolTurn(anAnswer('The roofing quote was 12k.')))

        await f.engineOf().processUtterance('what was the roofing quote')

        expect(f.editor.scrolledTo).toBeNull()
      })
    })
  })
})
