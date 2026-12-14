import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MistralProvider } from '../mistral-provider'
import { OfferedTools } from '../models/offered-tools'
import { Outcomes } from '../../../shared/models/outcome'
import { ChatMessage } from '../models/chat-message'
import { TokenUsage } from '../models/token-usage'
import { ToolCall } from '../models/tool-call'
import {
  TOOLS,
  abortError,
  jsonResponse,
  replyOf,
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

      const outcome = await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

      expect(outcome.hasFailed()).toBe(false)
      if (!outcome.succeeded()) return
      const turn = outcome.value
      expect(turn.isToolCalls()).toBe(true)
      expect(turn.calls).toEqual([new ToolCall('c1', 'replace_text', { anchor_text: 'a' })])
    })

    it('maps content to ChatTurn text when the chat response is plain', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'all done' }))

      const outcome = await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

      expect(outcome.hasFailed()).toBe(false)
      if (!outcome.succeeded()) return
      const turn = outcome.value
      expect(turn.isText()).toBe(true)
      expect(turn.content).toBe('all done')
    })

    it('returns a chat-step failure when the chat request rejects', async () => {
      fetchMock.mockRejectedValue(new Error('network down'))

      const outcome = await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

      expect(outcome).toEqual(Outcomes.failure('chat', 'request failed: Error: network down'))
    })

    describe('reasoning effort', () => {
      const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body)

      beforeEach(() => {
        fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))
      })

      // A model without the setting refuses a request naming it, so an empty one is left out.
      it('sends no reasoning_effort when none is set', async () => {
        await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

        expect(Object.keys(sentBody())).not.toContain('reasoning_effort')
      })

      it('sends the reasoning_effort it was given, as given', async () => {
        const reasoning = new MistralProvider('test-key', 'zai-glm-5-3-flash', 'none')

        await reasoning.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

        expect(sentBody().reasoning_effort).toBe('none')
      })
    })

    describe('tool choice', () => {
      const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body)

      beforeEach(() => {
        fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))
      })

      it('sends tool_choice auto when no tool choice is given', async () => {
        await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

        expect(sentBody().tool_choice).toBe('auto')
      })

      describe('when the tool choice is none', () => {
        beforeEach(async () => {
          await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS, 'none'))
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

      await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

      expect(fetchMock.mock.calls[0][1].signal).toBeUndefined()
    })

    // The API rejects an assistant message carrying neither words nor calls,
    // and a session restored from a record holding one would fail every turn
    // rather than only the turn that stored it.
    it('drops an assistant message that says nothing, so a stored one cannot fail every turn', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

      await provider.complete(
        [ChatMessage.user('hi'), ChatMessage.model(''), ChatMessage.user('still here')],
        OfferedTools.of(TOOLS),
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

      await provider.complete([ChatMessage.toolCallResult('call-1', '')], OfferedTools.of(TOOLS))

      const sent = JSON.parse(fetchMock.mock.calls[0][1].body).messages

      expect(sent).toEqual([{ role: 'tool', tool_call_id: 'call-1', content: '' }])
    })
  })

  describe('when the chat response carries usage', () => {
    const usage = { prompt_tokens: 5200, completion_tokens: 140, total_tokens: 5340 }

    it('carries the tokens on a tool-call reply', async () => {
      const call = { id: 'c1', function: { name: 'grep_notes', arguments: '{}' } }
      fetchMock.mockResolvedValue(replyOf({ tool_calls: [call] }, usage))

      const outcome = await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

      if (!outcome.succeeded()) throw new Error('expected a reply')
      expect(outcome.value.usage).toEqual(new TokenUsage(5200, 140))
    })

    it('carries the tokens on a text reply', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }, usage))

      const outcome = await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

      if (!outcome.succeeded()) throw new Error('expected a reply')
      expect(outcome.value.usage).toEqual(new TokenUsage(5200, 140))
    })
  })

  describe('when the chat response carries no usage', () => {
    it('returns the reply with null usage', async () => {
      fetchMock.mockResolvedValue(replyOf({ content: 'ok' }))

      const outcome = await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

      if (!outcome.succeeded()) throw new Error('expected a reply')
      expect(outcome.value.usage).toBeNull()
    })
  })

  describe('when the chat API responds non-2xx', () => {
    it('returns the chat failure', async () => {
      fetchMock.mockResolvedValue(new Response('rate limited', { status: 429 }))

      const outcome = await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS))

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

      await provider.complete([ChatMessage.user('hi')], OfferedTools.of(TOOLS), controller.signal)

      expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal)
    })

    it('returns a cancelled outcome when the request is aborted', async () => {
      fetchMock.mockRejectedValue(abortError())

      const outcome = await provider.complete(
        [ChatMessage.user('hi')],
        OfferedTools.of(TOOLS),
        controller.signal,
      )

      expect(outcome).toEqual(Outcomes.cancelled('chat'))
    })

    it('reports an abort as not failed, so the panel does not call it an error', async () => {
      fetchMock.mockRejectedValue(abortError())

      const outcome = await provider.complete(
        [ChatMessage.user('hi')],
        OfferedTools.of(TOOLS),
        controller.signal,
      )

      expect(outcome.hasFailed()).toBe(false)
    })
  })
})
