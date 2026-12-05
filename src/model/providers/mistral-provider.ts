import {
  Attempt,
  Cancelled,
  Failure,
  FailureStep,
  Outcome,
  Outcomes,
} from '../../shared/models/outcome'
import { ApiMessage, ApiUsage, MistralMapper } from './mistral-mapper'
import { ChatMessage, ChatProvider, ChatTurn, ToolSchema, TranscriptionProvider } from './types'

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
    tools: ToolSchema[],
    signal?: AbortSignal,
  ): Promise<Outcome<ChatTurn>> {
    const payload = {
      model: this.editModel,
      // A message saying nothing is dropped rather than sent: the API rejects
      // one outright, and a session restored from a record written before the
      // harness stopped storing them would otherwise fail every turn.
      messages: messages
        .filter((message) => !message.saysNothing())
        .map(MistralMapper.toApiMessage),
      tools: tools.map(MistralMapper.toApiTool),
      tool_choice: 'auto',
      ...(this.reasoningEffort === '' ? {} : { reasoning_effort: this.reasoningEffort }),
    }
    const body = await this.request('chat', '/chat/completions', {
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' },
      signal,
    })
    if (!body.succeeded()) return Outcomes.relay(body)
    const data = body.value as { choices?: { message?: ApiMessage }[]; usage?: ApiUsage }
    const turn = MistralMapper.toChatTurn(data.choices?.[0]?.message ?? {})
    return Outcomes.success(turn.withUsage(MistralMapper.toTokenUsage(data.usage)))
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
  ): Promise<Outcome<unknown>> {
    try {
      const response = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.apiKey}`, ...init.headers },
        body: init.body,
        signal: init.signal,
      })
      return await this.parseResponse(step, response)
    } catch (error) {
      // An abort is the user stopping the turn, not the request failing, so it
      // is reported as its own outcome rather than as a chat failure.
      if (MistralProvider.wasAborted(error)) return Outcomes.cancelled(step)
      return Outcomes.failure(step, `request failed: ${String(error)}`)
    }
  }

  private static wasAborted(error: unknown): boolean {
    return error instanceof Error && error.name === 'AbortError'
  }

  private static reason(outcome: Failure<unknown> | Cancelled<unknown>): string {
    return outcome.hasFailed() ? outcome.message : 'the request was abandoned'
  }

  private async parseResponse(step: FailureStep, response: Response): Promise<Outcome<unknown>> {
    if (!response.ok) {
      const snippet = (await response.text()).slice(0, 200)
      return Outcomes.failure(step, `API responded ${response.status}: ${snippet}`)
    }
    return Outcomes.success(await response.json())
  }
}
