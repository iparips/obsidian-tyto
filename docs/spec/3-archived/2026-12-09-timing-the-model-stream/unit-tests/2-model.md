---
created: 2026-12-09
updated: 2026-12-09
---

# Model

## MistralProvider

In src/model/providers/tests/mistral-provider.test.ts. jsonResponse stays for transcription; chat cases take a new local helper building a Response over a ReadableStream of SSE text, one enqueued piece per argument, so a case can split an event across reads. A recording ChatStreamListener fake lists the kinds it was told.

The suite's happy-dom Response supports this, checked on 2026-12-09: a ReadableStream body reads back in the pieces enqueued, and a stream errored after a piece rejects the next read with the error's name intact, for an Error named AbortError and for a DOMException alike. A cancel case can therefore error the stream with the file's existing abortError helper.

The error has to come on a later pull, not in start. Erroring in start discards what was enqueued there, as the streams standard says, so the listener would never hear the chunk before the abort. The broken-stream helper enqueues one piece per pull and errors on the pull after the last.

Every existing chat case moves to the streamed helper with the same expectation. That is the regression check that the assembled ChatTurn equals the one a JSON body produced.

### complete

```text
send payload with stream: true
listener?.markRequestSent()
request(chat, ..., readFn = readStream)
  non-2xx: failure with status and snippet, as today
  readStream(response):
    assembler = new MistralReplyAssembler()
    for data of ServerSentEvents.readData(response.body)  // stops at [DONE]
      chunk = JSON.parse(data)
      listener?.markChunkArrived(MistralMapper.getChunkKind(chunk))
      assembler.addChunk(chunk)
    return assembler.buildChatTurn()
  AbortError while reading: cancelled('chat')
  any other throw while reading: failure('chat', 'request failed: ...')
```

```text
the request
  sends stream: true
  marks the request sent before fetch resolves
the stream assembles a text reply
  joins string deltas into one ChatTurn text
  joins an event split across two reads
  ignores a comment line and a blank keep-alive
  stops at data: [DONE] without parsing it
  ends cleanly when the body closes without [DONE]
the stream assembles tool calls
  takes a call sent whole in one delta
  takes two calls sent whole in two deltas, in order
  joins argument fragments when only the first fragment carries an id
  stringifies an object argument, so the call reads as a string one would
  keeps text sent alongside the calls
thinking arrives before the answer
  leaves the thinking out of the reply text
  marks the thinking chunks other and the first text chunk answer
the chunk kinds
  marks a role-only first chunk with empty content other
  marks a tool call delta answer
  marks the usage-only last chunk other
usage
  carries the usage from the last chunk that has it
  carries the usage when it rides on the same chunk as the finish
  returns null usage when no chunk carries any
the user cancels mid-stream
  returns cancelled when the body errors with an AbortError after a chunk
  told the listener every chunk read before the abort
a stream breaks mid-reply
  returns a chat failure naming the error
  returns a chat failure on an event that is not JSON
with no listener
  completes as with one, so a caller with nothing to time is unchanged
transcribing
  is unchanged: the existing three cases stay on jsonResponse
```
