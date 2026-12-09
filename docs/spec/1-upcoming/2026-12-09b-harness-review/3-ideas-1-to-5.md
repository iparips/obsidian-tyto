# Ideas 1 To 5

Ranked by value to Tyto against effort. Effort sizes are defined in [1-index.md](1-index.md#effort).

## 1. Stop sending earlier turns' tool results

What and where
- OpenCode's first compaction level clips or drops old tool output before it ever summarises: opencode/packages/core/src/session/compaction.ts (TRANSCRIPT_LEVELS). Pi does it per message without touching the stored record: pi-mono/packages/coding-agent/docs/session-format.md, ContextEditEntry.
- Tyto today: ToolCallExecutor (Engine) at src/engine/turn/tool-call-executor.ts appends every result to SessionRepository (Session), and ModelService (Engine) sends the whole history on every request.

Why it fits
- A voice session is many short turns, so input tokens grow with every utterance. On a phone that is latency; on a cheap model it is also attention, since old note bodies compete with the fresh note Tyto re-reads each step.
- Earlier results are stale by Tyto's own rule: the note context message already tells the model to ignore earlier copies.
- Pure string work, no model call, no Node API.

How it fits
- Add HistoryProjection (Model, new) beside ModelRequestParts (Model). It maps the stored history to what is sent: tool results from turns before the previous one become a one-line stub, with the call kept so every call id still has its answer.
- SessionRepository, session.json and the transcript stay whole, so the panel and the copy button are unaffected.
- Clip only at a turn boundary, so the prefix is stable within a turn. Vault Operator learnt that small, frequent prunes cost more in cache rewrites than they save: vault-operator/src/core/condensingDefaults.ts.

Effort: M. The projection is small; the eval run covering follow-on turns ("actually make that level two") is the work.

## 2. Tolerate typographic drift in anchors

What and where
- Pi retries a failed match after normalising curly quotes, Unicode dashes, odd spaces and trailing whitespace: pi-mono/packages/coding-agent/src/core/tools/edit-diff.ts, normalizeForFuzzyMatch and fuzzyFindText. OpenCode and Vault Operator do the same in their edit tools.
- Tyto today: NoteEditor.findAnchor (Engine) at src/engine/note-editing/note-editor.ts is a bare indexOf.

Why it fits
- Obsidian's smart punctuation and pasted text put curly quotes and en dashes in notes. A cheaper model echoing a line back tends to straighten them, and the edit is refused.
- Each miss costs a step from a 20-call budget and counts towards the repeated-refusal stop.

How it fits
- Add AnchorNormaliser (Engine, new) in src/engine/note-editing. Use one-for-one character swaps only (quotes, dashes, spaces), so an offset in the normalised text is the same offset in the original and no mapping is needed.
- findAnchor tries exact first, then normalised, and accepts the fallback only when it matches once. The replacement is written as the model sent it. The applied result says a near match was used.
- Skip Aider's edit-distance matching: Aider itself disabled it behind an early return in aider/aider/coders/editblock_coder.py.

Effort: S.

## 3. Say more when an anchor fails

What and where
- Aider's failure message quotes the closest real lines, says when the replacement text is already in the file, and names which other edits applied: aider/aider/coders/editblock_coder.py, apply_edits and find_similar_lines.
- Vault Operator adds a hint to use another tool when the payload is large: vault-operator/src/core/tools/vault/EditFileTool.ts.
- Tyto today: NoteEditTool.applyOperation (Engine) at src/engine/tools/note-edit-tool.ts returns the anchor's first line and the note path.

Why it fits
- A weaker model told only "not found" lengthens the anchor and misses again. Shown the line it probably meant, it copies it.
- "The text is already there" answers the confusion Tyto's base prompt spends two paragraphs on, at the moment it occurs.

How it fits
- On noMatch, NoteEditTool asks a ClosestLines (Engine, new) helper for the one or two most similar lines of the note and appends them. A bigram overlap score is enough; no diff library.
- Before reporting noMatch for an insert or replace, check whether the content already sits in the note and say so.

Effort: S.

## 4. Retry a throttled or failed request in the plugin

What and where
- Pi retries at the agent level, three attempts from 2 seconds: pi-mono/packages/coding-agent/docs/settings.md. OpenCode classifies the failure first, so an account cap is not retried as a throttle: opencode/packages/ai/src/provider-error.ts.
- Tyto today: RetryingChatProvider and AccountFailureBreaker (Evals) exist at src/testUtils/evals/provider/, but the shipped MistralProvider (Model) fails the turn on the first 429 or 5xx.

Why it fits
- Mobile networks and a shared rate limit make transient failures routine, and a failed voice turn means saying it again.

How it fits
- Move the retry wrapper from testUtils into src/model/providers and compose it in src/wiring, which is where cross-package construction belongs. Retry only before the first chunk arrives, and honour the AbortSignal between attempts.
- Keep 401, 402 and 403 as immediate failures with the existing message.

Effort: S.

## 5. Have resolve_date name the daily note

What and where
- Vault Operator reads the core daily-notes plugin's folder and format to compute a note path: vault-operator/src/core/tools/vault/GetDailyNoteTool.ts. Its hand-rolled formatter has token bugs and no week tokens, so take the idea, not the code.
- Tyto today: ResolvedDate.describe (Model) at src/model/resolved-date.ts returns the date and its ISO week. The search prompt then teaches the model to list the week folder and read the naming off it.

Why it fits
- The eval vault's format, "[Week-]WW/MM-DD-ddd" under "1 - Journal/Weekly", yields the exact path. Most of the 11.6 KB search section exists to stop a cheap model guessing that path.
- Obsidian bundles moment on mobile, so formatting needs no new dependency.

How it fits
- Add DailyNotePath (Search, new): reads the daily-notes settings and formats a date. The suite already parses those settings at src/testUtils/evals/vault/daily-notes-settings.ts.
- DateToolService (Engine) appends the path to the result when a note exists there, and records it with PathsReturnedByVaultRepository (Engine) so choose_note and open_note accept it. The user still confirms through choose_note.
- Notes archived out of the folder still need glob, so the glob rules shrink rather than vanish.

Caveat: the settings are read through app.internalPlugins, which is not public API. Fall back to today's behaviour when it is absent.

Effort: M. A prompt change, so it needs an eval run.
