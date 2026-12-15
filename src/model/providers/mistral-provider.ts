import {
  Attempt,
  Cancelled,
  Failure,
  FailureStep,
  Outcome,
  Outcomes,
} from '../../shared/models/outcome'
import { ApiStreamChunk, MistralMapper } from './mistral-mapper'
import { MistralReplyAssembler } from './mistral-reply-assembler'
import { ServerSentEvents } from './server-sent-events'
import {
  ChatMessage,
  ChatProvider,
  ChatStreamListener,
  ChatTurn,
  OfferedTools,
  TranscriptionProvider,
} from './types'

const API_BASE = 'https://api.mistral.ai/v1'
const TRANSCRIBE_MODEL = 'voxtral-mini-latest'

export class MistralProvider implements TranscriptionProvider, ChatProvider {
  constructor(
    private apiKey: string,
    private editModel: string,
    // Sent as reasoning_effort only when set: its values differ by model, and a
    // model without the setting rejects any request carrying it.
    private reasoningEffort: string = '',
  ) {}

  async transcribe(audio: Blob, mimeType: string): Promise<Attempt<string>> {
    const form = new FormData()
    form.append('file', audio, MistralMapper.fileNameFor(mimeType))
    form.append('model', TRANSCRIBE_MODEL)
    // No signal is passed, so the shared request never comes back cancelled here.
    const body = await this.request('transcription', '/audio/transcriptions', { body: form })
    if (!body.succeeded()) return Outcomes.failure('transcription', MistralProvider.reason(body))
    const data = body.value as { text?: string }
    return Outcomes.success(data.text ?? '')
  }

  async complete(
    messages: ChatMessage[],
    offered: OfferedTools,
    signal?: AbortSignal,
    listener?: ChatStreamListener,
  ): Promise<Outcome<ChatTurn>> {
    const body = JSON.stringify(this.buildPayload(messages, offered))
    listener?.markRequestSent()
    const turn = await this.request(
      'chat',
      '/chat/completions',
      { body, headers: { 'Content-Type': 'application/json' }, signal },
      (response) => MistralProvider.readStream(response, listener),
    )
    if (!turn.succeeded()) return Outcomes.relay(turn)
    return Outcomes.success(turn.value as ChatTurn)
  }

  private buildPayload(messages: ChatMessage[], offered: OfferedTools) {
    return {
      model: this.editModel,
      // A message saying nothing is dropped rather than sent: the API rejects
      // one outright, and a session restored from a record written before the
      // harness stopped storing them would otherwise fail every turn.
      messages: messages
        .filter((message) => !message.saysNothing())
        .map(MistralMapper.toApiMessage),
      tools: offered.schemas.map(MistralMapper.toApiTool),
      tool_choice: offered.choice,
      ...(this.reasoningEffort === '' ? {} : { reasoning_effort: this.reasoningEffort }),
      stream: true,
    }
  }

  // An abort or a broken body rejects a read here, inside request's try, so
  // request's catch maps it as it maps a failed fetch.
  private static async readStream(
    response: Response,
    listener?: ChatStreamListener,
  ): Promise<ChatTurn> {
    if (response.body === null) throw new Error('the reply had no body')
    const assembler = new MistralReplyAssembler()
    // eslint-disable-next-line no-restricted-syntax -- An async stream has no forEach
    for await (const data of ServerSentEvents.readData(response.body)) {
      const chunk = JSON.parse(data) as ApiStreamChunk
      listener?.markChunkArrived(MistralMapper.getChunkKind(chunk))
      assembler.addChunk(chunk)
    }
    return assembler.buildChatTurn()
  }

  // fetch rather than Obsidian's requestUrl, which the guidelines otherwise
  // prefer. requestUrl takes no AbortSignal, and the signal below is what makes
  // a cancelled turn stop the request rather than wait for the model. The CORS
  // that requestUrl exists to bypass is not in play: api.mistral.ai allows any
  // origin. The override in eslint.config.mjs records the same reasoning.
  private async request(
    step: FailureStep,
    path: string,
    init: { body: BodyInit; headers?: Record<string, string>; signal?: AbortSignal },
    readFn: (response: Response) => Promise<unknown> = (response) => response.json(),
  ): Promise<Outcome<unknown>> {
    try {
      // The origin is the API_BASE constant, and both callers pass a literal path.
      // fallow-ignore-next-line security-sink
      const response = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.apiKey}`, ...init.headers },
        body: init.body,
        signal: init.signal,
      })
      return await this.parseResponse(step, response, readFn)
    } catch (error) {
      return MistralProvider.failureOf(step, error)
    }
  }

  // An abort is the user stopping the turn, not the request failing, so it
  // is reported as its own outcome rather than as a chat failure.
  private static failureOf(step: FailureStep, error: unknown): Outcome<unknown> {
    if (MistralProvider.wasAborted(error)) return Outcomes.cancelled(step)
    return Outcomes.failure(step, `request failed: ${String(error)}`)
  }

  private static wasAborted(error: unknown): boolean {
    return error instanceof Error && error.name === 'AbortError'
  }

  private static reason(outcome: Failure<unknown> | Cancelled<unknown>): string {
    return outcome.hasFailed() ? outcome.message : 'the request was abandoned'
  }

  private async parseResponse(
    step: FailureStep,
    response: Response,
    readFn: (response: Response) => Promise<unknown>,
  ): Promise<Outcome<unknown>> {
    if (!response.ok) {
      const snippet = (await response.text()).slice(0, 200)
      return Outcomes.failure(step, `API responded ${response.status}: ${snippet}`)
    }
    return Outcomes.success(await readFn(response))
  }
}
