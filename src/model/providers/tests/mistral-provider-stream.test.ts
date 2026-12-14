import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MistralProvider } from '../mistral-provider'
import { OfferedTools } from '../models/offered-tools'
import { Outcomes } from '../../../shared/models/outcome'
import { ChatMessage } from '../models/chat-message'
import { TokenUsage } from '../models/token-usage'
import { ToolCall } from '../models/tool-call'
import { ChatStreamListener } from '../types'
import {
  TOOLS,
  abortError,
  streamResponse,
  brokenStreamResponse,
  event,
  DONE,
  deltaEvent,
  replyOf,
  RecordingListener,
} from '../../../testUtils/model/mistral-responses'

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

  describe('when the chat reply streams', () => {
    const complete = (listener?: ChatStreamListener) =>
      provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS), undefined, listener)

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
