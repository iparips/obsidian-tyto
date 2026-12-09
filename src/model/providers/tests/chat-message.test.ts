import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../models/chat-message'

describe('ChatMessage', () => {
  describe('when built as a refusal', () => {
    const refusal = ChatMessage.toolCallRefusal('call-1', 'no tool named "x"')

    it('is a tool result answering its call id, with the reason as content', () => {
      expect([refusal.isToolResult(), refusal.toolCallId, refusal.content]).toEqual([
        true,
        'call-1',
        'no tool named "x"',
      ])
    })

    it('says it is a refusal', () => {
      expect(refusal.isRefusal()).toBe(true)
    })
  })

  describe('when built as a plain tool result', () => {
    it('says it is not a refusal', () => {
      expect(ChatMessage.toolCallResult('call-1', 'the note').isRefusal()).toBe(false)
    })
  })

  describe('when built as any other message', () => {
    it('says it is not a refusal', () => {
      const messages = [ChatMessage.user('a'), ChatMessage.system('b'), ChatMessage.model('c')]

      expect(messages.map((message) => message.isRefusal())).toEqual([false, false, false])
    })
  })
})
