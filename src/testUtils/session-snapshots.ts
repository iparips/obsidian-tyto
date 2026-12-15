import { ChatMessage } from '../model/providers/models/chat-message'
import {
  SESSION_SNAPSHOT_VERSION,
  StoredMessages,
  SessionSnapshot,
} from '../session/models/session-snapshot'

// A record of one utterance on the day note, as the store would hand it back.
export const aSnapshot = (overrides: Partial<SessionSnapshot> = {}): SessionSnapshot => ({
  version: SESSION_SNAPSHOT_VERSION,
  targetPath: 'Journal/day.md',
  messages: [StoredMessages.of(ChatMessage.user('add a heading'))],
  entries: [{ kind: 'user', text: 'add a heading' }],
  ...overrides,
})
