# Ideas 1 To 5

Ranked by value to Tyto against effort. Effort sizes are defined in [1-index.md](1-index.md#effort).

## 1. Stop resending what earlier turns did

Status: done, in 2026-12-09f-forgetting-earlier-turns.

What and where

- OpenCode bounds history in levels before it ever summarises: clip tool outputs to 2,000 characters, then remove them, then keep user messages only. opencode/packages/core/src/session/compaction.ts, TRANSCRIPT_LEVELS.
- Pi changes what the model sees without touching the stored record (pi-mono/packages/coding-agent/docs/session-format.md, ContextEditEntry), and cuts by tokens kept rather than turns (docs/compaction.md, keepRecentTokens).
- Vault Operator's prompt warns that a note body in both the reply and the tool call doubles its cost: vault-operator/src/core/prompts/sections/obsidianConventions.ts.
- Tyto today: ToolCallExecutor (Engine) at src/engine/turn/tool-call-executor.ts stores every call with its full arguments, every result and every refusal in SessionRepository (Session), and ModelService (Engine) sends all of it on every request. A write_note from three turns ago is resent whole.

Why it fits

- A voice session is many short turns, so input tokens grow with every utterance. On a phone that is latency; on a cheap model it is also attention, since old note bodies compete with the fresh note Tyto re-reads each step.
- Earlier copies are stale by Tyto's own rule: the note context message already tells the model to ignore them.
- Pure string work, no model call, no Node API.

How it fits

- Add HistoryProjection (Model, new) beside ModelRequestParts (Model). It maps the stored history to what is sent, in levels by age:
  - The last turn goes whole, so a follow-on such as "actually make that heading level two" still sees what it refers to.
  - The turn before keeps its calls and results, with results clipped and long call arguments such as write_note or insert content replaced by their length; the applied result already names where they landed.
  - Older turns keep only the user's words and the model's final reply.
- Refused calls and their refusals are dropped once their turn has ended. They told the model what to do next in that turn and nothing after it; the eval runs to 2026-12-08 hold 89 applicable_skills refusals alone.
- Every call that is sent keeps its result, clipped or not, so no call id goes unanswered.
- A size cap sits over the levels: a turn whose results run past a set number of characters is clipped as if it were a level older, so one turn that read six notes costs no more than one that read one.
- SessionRepository, session.json and the transcript stay whole, so the panel and the copy button are unaffected.
- Clip only at a turn boundary, so the prefix is stable within a turn. Vault Operator learnt that small, frequent prunes cost more in cache rewrites than they save: vault-operator/src/core/condensingDefaults.ts.

Answering questions across turns

- A question such as "what did I find challenging in the last month" spends its cost inside its own turn: 8 to 16 tool calls and up to 136,000 prompt tokens in the eval run of 2026-12-08. This idea cuts none of that; it cuts what the question costs every turn after it. The in-turn cost belongs to searching by date, which comes first: 2026-12-09e-searching-by-date.
- A follow-up needs different things at different distances. "Tell me more about the swim" needs the last turn whole. "Which notes was that from", two turns on, needs the answer and its sources but none of the greps behind them. The stored answer is the model message TurnEndingService.endTurnWithAnswer (Engine) writes, which carries the answer text but not the sources list, so an older turn keeps a sources line appended to it.
- Forgetting is where follow-ups break, so it lands one level at a time, each checked against eval cases that span several turns. Those cases are written first, while the whole history is still sent: 2026-12-09f-forgetting-earlier-turns.

Effort: M. The projection is small; the multi-turn eval cases and a run per level are the work.

## 2. Have resolve_date name the daily note

Status: done, in 2026-12-09e-searching-by-date.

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

## 3. Plan within the budget, and say when it is too small

Status: built in 2026-12-10c-sizing-a-task-to-the-budget, its build review outstanding.

What and where

- OpenCode's last step sets tool choice to none and asks for what was done, what remains and what to do next: opencode/packages/core/src/session/runner/max-steps.ts and runner/llm.ts.
- Tyto today: BudgetMessage (Model) at src/model/prompt/budget-message.ts tells the model its calls left on every request. Its advice is about searching only: search what fits, then answer.
- On exhaustion, TurnOutcomes.exhausted (Engine) at src/engine/turn/ending/turn-outcomes.ts returns a fixed message pointing at the steps list.
- The budget is the user's to set: Turn step budget in settings, maxTurnSteps (Settings), default 20. Nothing tells the user when to raise it.

Why it fits

- A voice user wants to hear what landed and what did not. The steps list is a desktop affordance.
- A model that sizes the task first can choose what to leave out, rather than running dry halfway through an edit.
- A turn that ran out tells the user to try a smaller instruction. When the instruction was reasonable, raising the budget is the better advice, and only the setting's name makes it actionable.

How it fits

- Plan: the budget message on the first request asks the model to size the task against its calls, for edits as well as search.
- Ask before starting: when the task clearly will not fit, the model makes no calls. It tells the user, names the budget the task needs, and points at the Turn step budget setting. The prompt gives the setting's name, since the model cannot know it.
- Suggest near the end: when the running-low warning fires and the work left will not fit, the model says what it did, what remains, and the budget the whole task needed.
- Report: on exhaustion, ConversationTurnRunner.run (Engine) makes one extra request with tools off. The exhausted ending carries the model's words, including the budget suggestion, above the harness line. ChatProvider.complete (Model) gains a tool choice argument; MistralProvider already sends tool_choice.

Decisions

- 20 calls suits most turns, so the default stays. A suggestion should be rare; if it is not, the prompt is over-cautious.
- A task that clearly will not fit is asked about, not started. A half-done edit is worse than one more utterance.
- The model, not the harness, gives the suggestion. Only the model can size the work left.
- The suggestion appears at most at those two points: before the first call, or once the running-low warning has fired. Never mid-turn otherwise, and never on a turn that fits.

Evidence to gather first

- How many eval runs end exhausted, and which cases. Idea 4's counters give the per-case calls.
- Whether a model asked to size a task names a sensible count. One eval case with a deliberately large instruction checks it.
- Whether ordinary turns stay quiet. The existing cases should pass with no budget suggestion in any reply.

Effort: M. It touches the provider interface, the runner, the ending and the prompt, so it needs an eval run.

## 4. Measure cost, refusals and reliability in the evals

Status: done except paired runs, which are deferred. Cost, tokens and refusal counts per case landed in 2026-12-09d-counting-what-a-case-costs; each report also counts the cases that passed every run.

What and where

- Aider records cost, seconds per case and a well-formed rate beside the pass rate: aider/benchmark/benchmark.py. Cline reports pass^k: cline/evals/analysis/src/metrics.ts. Pi pairs runs with and without a change and reports lift: pi-mono/packages/evals/README.md.
- Tyto today: summary.md has pass rate, first-answer latency and tokens per second.

Why it fits

- Tyto's model choice is a cost decision, and nothing prices a run.
- A case can pass 5 of 5 while spending half its budget on refusals. That count is the early signal when trying a cheaper model, and the measure ideas 8, 9 and 10 should move.

How it fits

- All inside src/testUtils/evals. TokenUsage (Model) is already recorded per step; a price per model in eval-config.ts gives dollars.
- The trajectory reader counts refusals, anchor misses and stuck endings per run. The tally adds pass^5.
- Paired runs come later: one suite invocation over two commits, reported side by side with the difference per case.

Paired runs across two commits

- Each commit runs its own suite and engine, checked out into a temporary folder and built there. The suite imports src directly, so it must match the commit it drives; one suite run against both would break on any file move.
- Both runs read one shared set of cases, taken from the newer commit. A case edited or added on one side would otherwise be a different test on each.
- A case the older commit cannot run, such as one using a case format it predates, is listed as skipped, not failed.
- Both runs go at once, on the same model, so API speed, load and a silent model update affect both alike.
- It costs two builds and twice the tokens, so it is for judging a change, not for routine runs.
- Commits rather than prompt variants, so it judges any change: idea 3 changes the runner and the ending as well as the prompt.

Evidence so far

- Counting refusals by hand across the eval runs to 2026-12-08 found 89 for a missing applicable_skills, 32 for opening a note the user had not chosen, 32 for a repeated lookup, 18 anchor misses and none for malformed arguments. A malformed call is not refused today but run: a grep with no pattern searched for "undefined".
- The counts vary by model far more than the pass rates do: 5 to 34 skill-declaration refusals per suite on glm-5-3-flash, 0 to 1 on deepseek flash at low reasoning. Most of those suites still passed.

Effort: S for the counters and cost, M with paired runs.

## 5. Retry a throttled or failed request in the plugin

Status: outstanding, waiting on evidence. No eval run has hit an API failure.

What and where

- Pi retries at the agent level, three attempts from 2 seconds: pi-mono/packages/coding-agent/docs/settings.md. OpenCode classifies the failure first, so an account cap is not retried as a throttle: opencode/packages/ai/src/provider-error.ts.
- Tyto today: RetryingChatProvider and AccountFailureBreaker (Evals) exist at src/testUtils/evals/provider/, but the shipped MistralProvider (Model) fails the turn on the first 429 or 5xx.

Why it fits

- Mobile networks and a shared rate limit make transient failures routine, and a failed voice turn means saying it again.

How it fits

- Move the retry wrapper from testUtils into src/model/providers and compose it in src/wiring, which is where cross-package construction belongs. Retry only before the first chunk arrives, and honour the AbortSignal between attempts.
- Keep 401, 402 and 403 as immediate failures with the existing message.

Evidence so far

- None. No eval run errored and no run log shows an API failure, though the eval wrapper does not record the retries it makes. The wrapper exists because four cases run at once; a plugin user sends one request at a time.
- Backing off 2, 4 and 8 seconds turns a fast failure into a 14-second wait, which a voice user may like less than repeating the instruction. Ranked fifth for that reason; idea 4's metrics would show whether it is needed.

Effort: S.
