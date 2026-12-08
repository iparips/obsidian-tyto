const DONE = '[DONE]'
const EVENT_END = /\r?\n\r?\n/
const LINE_END = /\r?\n/
const DATA_FIELD = 'data:'

export class ServerSentEvents {
  static async *readData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
    for await (const event of ServerSentEvents.readEvents(body)) {
      const data = ServerSentEvents.getData(event)
      if (data === DONE) return
      if (data !== null) yield data
    }
  }

  // An event can be split across reads, so a read's tail waits for the next one.
  private static async *readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let buffered = ''
    for (let read = await reader.read(); !read.done; read = await reader.read()) {
      buffered += decoder.decode(read.value, { stream: true })
      const events = buffered.split(EVENT_END)
      buffered = events.pop() ?? ''
      yield* events
    }
    yield buffered + decoder.decode()
  }

  // Null for an event with no data field: a comment or a blank keep-alive.
  private static getData(event: string): string | null {
    const data = event
      .split(LINE_END)
      .filter((line) => line.startsWith(DATA_FIELD))
      .map((line) => line.slice(DATA_FIELD.length).replace(/^ /, ''))
    return data.length === 0 ? null : data.join('\n')
  }
}
