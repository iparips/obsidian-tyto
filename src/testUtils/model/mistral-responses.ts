import { ChatStreamListener, StreamChunkKind, ToolSchema } from '../../model/providers/types'

export const TOOLS: ToolSchema[] = [
  {
    name: 'insert_at',
    description: 'Inserts text into the note',
    parameters: { type: 'object', properties: {}, required: [] },
  },
]

export const abortError = (): Error => {
  const error = new Error('The operation was aborted')
  error.name = 'AbortError'
  return error
}

export const jsonResponse = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })

const encoder = new TextEncoder()

// One enqueued piece per argument, so a case can split an event across reads.
export const streamResponse = (...pieces: string[]) =>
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
export const brokenStreamResponse = (error: Error, ...pieces: string[]) => {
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

export const event = (chunk: unknown) => `data: ${JSON.stringify(chunk)}\n\n`
export const DONE = 'data: [DONE]\n\n'
export const deltaEvent = (delta: unknown) => event({ choices: [{ delta }] })

// A whole reply as one delta, which is what a non-streamed body carried.
export const replyOf = (delta: unknown, usage?: unknown) =>
  streamResponse(event({ choices: [{ delta }], ...(usage === undefined ? {} : { usage }) }), DONE)

export class RecordingListener implements ChatStreamListener {
  readonly marks: ('sent' | StreamChunkKind)[] = []

  markRequestSent(): void {
    this.marks.push('sent')
  }

  markChunkArrived(kind: StreamChunkKind): void {
    this.marks.push(kind)
  }
}
