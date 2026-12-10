import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MistralProvider } from '../mistral-provider'
import { Outcomes } from '../../../shared/models/outcome'
import { ChatMessage } from '../models/chat-message'
import { TokenUsage } from '../models/token-usage'
import { ToolCall } from '../models/tool-call'
import { ChatStreamListener, StreamChunkKind, ToolSchema } from '../types'

const TOOLS: ToolSchema[] = [
  {
    name: 'insert_at',
    description: 'Inserts text into the note',
    parameters: { type: 'object', properties: {}, required: [] },
  },
]

const abortError = (): Error => {
  const error = new Error('The operation was aborted')
  error.name = 'AbortError'
  return error
}

const jsonResponse = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })

const encoder = new TextEncoder()

// One enqueued piece per argument, so a case can split an event across reads.
const streamResponse = (...pieces: string[]) =>
  new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        pieces.forEach((piece) => controller.enqueue(encoder.encode(piece)))
        controller.close()
      },
    }),
    { status: 200, headers: { 'Content-Type': 'text/event-stream' } },
  )

// Errors on the pull after the pieces, since erroring in start discards what was queued.
const brokenStreamResponse = (error: Error, ...pieces: string[]) => {
  const remaining = [...pieces]
  return new Response(
    new ReadableStream<Uint8Array>({
      pull(controller) {
        const piece = remaining.shift()
        if (piece === undefined) controller.error(error)
        else controller.enqueue(encoder.encode(piece))
      },
    }),
    { status: 200 },
  )
}

const event = (chunk: unknown) => `data: ${JSON.stringify(chunk)}\n\n`
const DONE = 'data: [DONE]\n\n'
const deltaEvent = (delta: unknown) => event({ choices: [{ delta }] })

// A whole reply as one delta, which is what a non-streamed body carried.
const replyOf = (delta: unknown, usage?: unknown) =>
  streamResponse(event({ choices: [{ delta }], ...(usage === undefined ? {} : { usage }) }), DONE)

class RecordingListener implements ChatStreamListener {
  readonly marks: ('sent' | StreamChunkKind)[] = []

  markRequestSent(): void {
    this.marks.push('sent')
  }

  markChunkArrived(kind: StreamChunkKind): void {
    this.marks.push(kind)
  }
}

describe('MistralProvider', () => {
  let fetchMock: ReturnType<typeof vi.fn>
  let provider: MistralProvider

  beforeEach(() => {
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    provider = new MistralProvider('test-key', 'mistral-medium-latest')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('when transcribing', () => {
    it('returns transcript text when the transcription request succeeds', async () => {
      fetchMock.mockResolvedValue(jsonResponse({ text: 'hello world' }))

      const outcome = await provider.transcribe(new Blob(['audio']), 'audio/webm')

      expect(outcome).toEqual(Outcomes.success('hello world'))
    })

    it('returns a transcription-step failure when the API responds non-2xx', async () => {
      fetchMock.mockResolvedValue(new Response('unauthorised', { status: 401 }))

      const outcome = await provider.transcribe(new Blob(['audio']), 'audio/webm')

      expect(outcome).toEqual(Outcomes.failure('transcription', 'API responded 401: unauthorised'))
    })

    it('returns a transcription-step failure when the request is abandoned', async () => {
      fetchMock.mockRejectedValue(abortError())

      const outcome = await provider.transcribe(new Blob(['audio']), 'audio/webm')

      expect(outcome).toEqual(Outcomes.failure('transcription', 'the request was abandoned'))
    })
  })

  describe('when completing chat', () => {
    it('maps tool_calls to ChatTurn toolCalls when the chat response contains them', async () => {
      fetchMock.mockResolvedValue(
        replyOf({
          tool_calls: [
            { id: 'c1', function: { name: 'replace_text', arguments: '{"anchor_text":"a"}' } },
          ],
        }),
      )

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS)

      expect(outcome.hasFailed()).toBe(false)
      if (!outcome.succeeded()) return
      const turn = outcome.value
      expect(turn.isToolCalls()).toBe(true)
      expect(turn.calls).toEqual([{ id: 'c1', name: 'replace_text', args: { anchor_text: 'a' } }])
    })

    it('maps content to ChatTurn text when the chat response is plain', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'all done' }))

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS)

      expect(outcome.hasFailed()).toBe(false)
      if (!outcome.succeeded()) return
      const turn = outcome.value
      expect(turn.isText()).toBe(true)
      expect(turn.content).toBe('all done')
    })

    it('returns a chat-step failure when the chat request rejects', async () => {
      fetchMock.mockRejectedValue(new Error('network down'))

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS)

      expect(outcome).toEqual(Outcomes.failure('chat', 'request failed: Error: network down'))
    })

    describe('reasoning effort', () => {
      const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body)

      beforeEach(() => {
        fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))
      })

      // A model without the setting refuses a request naming it, so an empty one is left out.
      it('sends no reasoning_effort when none is set', async () => {
        await provider.complete([ChatMessage.user('hi')], TOOLS)

        expect(Object.keys(sentBody())).not.toContain('reasoning_effort')
      })

      it('sends the reasoning_effort it was given, as given', async () => {
        const reasoning = new MistralProvider('test-key', 'zai-glm-5-3-flash', 'none')

        await reasoning.complete([ChatMessage.user('hi')], TOOLS)

        expect(sentBody().reasoning_effort).toBe('none')
      })
    })

    describe('tool choice', () => {
      const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body)

      beforeEach(() => {
        fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))
      })

      it('sends tool_choice auto when no tool choice is given', async () => {
        await provider.complete([ChatMessage.user('hi')], TOOLS)

        expect(sentBody().tool_choice).toBe('auto')
      })

      describe('when the tool choice is none', () => {
        beforeEach(async () => {
          await provider.complete([ChatMessage.user('hi')], TOOLS, undefined, undefined, 'none')
        })

        it('sends tool_choice none', () => {
          expect(sentBody().tool_choice).toBe('none')
        })

        it('still sends the tools', () => {
          expect(sentBody().tools).toEqual([
            {
              type: 'function',
              function: {
                name: 'insert_at',
                description: 'Inserts text into the note',
                parameters: { type: 'object', properties: {}, required: [] },
              },
            },
          ])
        })
      })
    })

    it('passes no signal to fetch when none is given', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

      await provider.complete([ChatMessage.user('hi')], TOOLS)

      expect(fetchMock.mock.calls[0][1].signal).toBeUndefined()
    })

    // The API rejects an assistant message carrying neither words nor calls,
    // and a session restored from a record holding one would fail every turn
    // rather than only the turn that stored it.
    it('drops an assistant message that says nothing, so a stored one cannot fail every turn', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

      await provider.complete(
        [ChatMessage.user('hi'), ChatMessage.model(''), ChatMessage.user('still here')],
        TOOLS,
      )

      const sent = JSON.parse(fetchMock.mock.calls[0][1].body).messages

      expect(sent).toEqual([
        { role: 'user', content: 'hi' },
        { role: 'user', content: 'still here' },
      ])
    })

    // Dropping it would leave the call it answers unanswered, which the API
    // rejects in turn.
    it('keeps a tool result that carries no text, since a call needs its answer', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

      await provider.complete([ChatMessage.toolCallResult('call-1', '')], TOOLS)

      const sent = JSON.parse(fetchMock.mock.calls[0][1].body).messages

      expect(sent).toEqual([{ role: 'tool', tool_call_id: 'call-1', content: '' }])
    })
  })

  describe('when the chat response carries usage', () => {
    const usage = { prompt_tokens: 5200, completion_tokens: 140, total_tokens: 5340 }

    it('carries the tokens on a tool-call reply', async () => {
      const call = { id: 'c1', function: { name: 'grep_notes', arguments: '{}' } }
      fetchMock.mockResolvedValue(replyOf({ tool_calls: [call] }, usage))

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS)

      if (!outcome.succeeded()) throw new Error('expected a reply')
      expect(outcome.value.usage).toEqual(new TokenUsage(5200, 140))
    })

    it('carries the tokens on a text reply', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }, usage))

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS)

      if (!outcome.succeeded()) throw new Error('expected a reply')
      expect(outcome.value.usage).toEqual(new TokenUsage(5200, 140))
    })
  })

  describe('when the chat response carries no usage', () => {
    it('returns the reply with null usage', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS)

      if (!outcome.succeeded()) throw new Error('expected a reply')
      expect(outcome.value.usage).toBeNull()
    })
  })

  describe('when the chat API responds non-2xx', () => {
    it('returns the chat failure', async () => {
      fetchMock.mockResolvedValue(new Response('rate limited', { status: 429 }))

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS)

      expect(outcome).toEqual(Outcomes.failure('chat', 'API responded 429: rate limited'))
    })
  })

  describe('when the chat request is cancelled', () => {
    let controller: AbortController

    beforeEach(() => {
      controller = new AbortController()
    })

    it('passes the signal to fetch when one is given', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

      await provider.complete([ChatMessage.user('hi')], TOOLS, controller.signal)

      expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal)
    })

    it('returns a cancelled outcome when the request is aborted', async () => {
      fetchMock.mockRejectedValue(abortError())

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS, controller.signal)

      expect(outcome).toEqual(Outcomes.cancelled('chat'))
    })

    it('reports an abort as not failed, so the panel does not call it an error', async () => {
      fetchMock.mockRejectedValue(abortError())

      const outcome = await provider.complete([ChatMessage.user('hi')], TOOLS, controller.signal)

      expect(outcome.hasFailed()).toBe(false)
    })
  })

  describe('when the chat reply streams', () => {
    const complete = (listener?: ChatStreamListener) =>
      provider.complete([ChatMessage.user('hi')], TOOLS, undefined, listener)

    const replyText = async (listener?: ChatStreamListener) => {
      const outcome = await complete(listener)
      if (!outcome.succeeded()) throw new Error('expected a reply')
      return outcome.value.content
    }

    const replyCalls = async () => {
      const outcome = await complete()
      if (!outcome.succeeded()) throw new Error('expected a reply')
      return outcome.value.calls
    }

    describe('the request', () => {
      it('asks for a streamed reply', async () => {
        fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

        await complete()

        expect(JSON.parse(fetchMock.mock.calls[0][1].body).stream).toBe(true)
      })

      it('marks the request sent before fetch resolves', async () => {
        const listener = new RecordingListener()
        let marksAtFetch: string[] = []
        // A plain value rather than a promise: complete awaits it either way.
        fetchMock.mockImplementation(() => {
          marksAtFetch = [...listener.marks]
          return replyOf({ content: 'ok' })
        })

        await complete(listener)

        expect(marksAtFetch).toEqual(['sent'])
      })
    })

    describe('when the reply is text', () => {
      it('joins string deltas into one reply', async () => {
        fetchMock.mockResolvedValue(
          streamResponse(deltaEvent({ content: 'all ' }), deltaEvent({ content: 'done' }), DONE),
        )

        expect(await replyText()).toBe('all done')
      })

      it('joins an event split across two reads', async () => {
        const whole = deltaEvent({ content: 'all done' })
        fetchMock.mockResolvedValue(streamResponse(whole.slice(0, 12), whole.slice(12), DONE))

        expect(await replyText()).toBe('all done')
      })

      it('ignores a comment line and a blank keep-alive', async () => {
        fetchMock.mockResolvedValue(
          streamResponse(': keep-alive\n\n', '\n', deltaEvent({ content: 'ok' }), DONE),
        )

        expect(await replyText()).toBe('ok')
      })

      it('stops at data: [DONE] without parsing it', async () => {
        fetchMock.mockResolvedValue(
          streamResponse(deltaEvent({ content: 'ok' }), DONE, deltaEvent({ content: ' more' })),
        )

        expect(await replyText()).toBe('ok')
      })

      it('ends cleanly when the body closes without [DONE]', async () => {
        fetchMock.mockResolvedValue(streamResponse(deltaEvent({ content: 'ok' })))

        expect(await replyText()).toBe('ok')
      })
    })

    describe('when the reply carries tool calls', () => {
      const grep = (id: string, args: unknown) => ({
        id,
        function: { name: 'grep_notes', arguments: args },
      })

      it('takes two calls sent whole in two deltas, in order', async () => {
        fetchMock.mockResolvedValue(
          streamResponse(
            deltaEvent({ tool_calls: [grep('c1', '{"q":"jon"}')] }),
            deltaEvent({ tool_calls: [grep('c2', '{"q":"john"}')] }),
            DONE,
          ),
        )

        expect(await replyCalls()).toEqual([
          new ToolCall('c1', 'grep_notes', { q: 'jon' }),
          new ToolCall('c2', 'grep_notes', { q: 'john' }),
        ])
      })

      it('joins argument fragments when only the first fragment carries an id', async () => {
        fetchMock.mockResolvedValue(
          streamResponse(
            deltaEvent({ tool_calls: [grep('c1', '{"q":')] }),
            deltaEvent({ tool_calls: [{ function: { arguments: '"jon"}' } }] }),
            DONE,
          ),
        )

        expect(await replyCalls()).toEqual([new ToolCall('c1', 'grep_notes', { q: 'jon' })])
      })

      it('stringifies an object argument, so the call reads as a string one would', async () => {
        fetchMock.mockResolvedValue(replyOf({ tool_calls: [grep('c1', { q: 'jon' })] }))

        expect(await replyCalls()).toEqual([new ToolCall('c1', 'grep_notes', { q: 'jon' })])
      })

      it('keeps text sent alongside the calls', async () => {
        fetchMock.mockResolvedValue(
          streamResponse(
            deltaEvent({ content: 'Searching now.' }),
            deltaEvent({ tool_calls: [grep('c1', '{}')] }),
            DONE,
          ),
        )

        expect(await replyText()).toBe('Searching now.')
      })
    })

    describe('when thinking arrives before the answer', () => {
      const thinking = deltaEvent({ content: [{ type: 'thinking', thinking: [{ text: 'hm' }] }] })

      it('leaves the thinking out of the reply text', async () => {
        fetchMock.mockResolvedValue(streamResponse(thinking, deltaEvent({ content: 'ok' }), DONE))

        expect(await replyText()).toBe('ok')
      })

      it('marks the thinking chunks other and the first text chunk answer', async () => {
        const listener = new RecordingListener()
        fetchMock.mockResolvedValue(
          streamResponse(thinking, thinking, deltaEvent({ content: 'ok' }), DONE),
        )

        await complete(listener)

        expect(listener.marks).toEqual(['sent', 'other', 'other', 'answer'])
      })
    })

    describe('the chunk kinds', () => {
      it('marks a role-only first chunk, a tool call and a usage-only last chunk', async () => {
        const listener = new RecordingListener()
        fetchMock.mockResolvedValue(
          streamResponse(
            deltaEvent({ role: 'assistant', content: '' }),
            deltaEvent({
              tool_calls: [{ id: 'c1', function: { name: 'grep_notes', arguments: '{}' } }],
            }),
            event({ choices: [], usage: { prompt_tokens: 5, completion_tokens: 2 } }),
            DONE,
          ),
        )

        await complete(listener)

        expect(listener.marks).toEqual(['sent', 'other', 'answer', 'other'])
      })
    })

    describe('usage', () => {
      it('carries the usage from the last chunk that has it', async () => {
        fetchMock.mockResolvedValue(
          streamResponse(
            event({
              choices: [{ delta: { content: 'ok' } }],
              usage: { prompt_tokens: 5, completion_tokens: 1 },
            }),
            event({ choices: [], usage: { prompt_tokens: 5200, completion_tokens: 140 } }),
            DONE,
          ),
        )

        const outcome = await complete()

        if (!outcome.succeeded()) throw new Error('expected a reply')
        expect(outcome.value.usage).toEqual(new TokenUsage(5200, 140))
      })
    })

    describe('when the user cancels mid-stream', () => {
      beforeEach(() => {
        fetchMock.mockResolvedValue(
          brokenStreamResponse(abortError(), deltaEvent({ content: 'half' })),
        )
      })

      it('returns cancelled', async () => {
        expect(await complete()).toEqual(Outcomes.cancelled('chat'))
      })

      it('tells the listener every chunk read before the abort', async () => {
        const listener = new RecordingListener()

        await complete(listener)

        expect(listener.marks).toEqual(['sent', 'answer'])
      })
    })

    describe('when the stream breaks mid-reply', () => {
      it('returns a chat failure naming the error', async () => {
        fetchMock.mockResolvedValue(
          brokenStreamResponse(new Error('connection reset'), deltaEvent({ content: 'half' })),
        )

        expect(await complete()).toEqual(
          Outcomes.failure('chat', 'request failed: Error: connection reset'),
        )
      })

      it('returns a chat failure on an event that is not JSON', async () => {
        fetchMock.mockResolvedValue(streamResponse('data: {half\n\n', DONE))

        const outcome = await complete()

        expect(
          outcome.hasFailed() && outcome.message.startsWith('request failed: SyntaxError'),
        ).toBe(true)
      })
    })
  })
})
