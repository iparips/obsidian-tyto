---
created: 2026-12-05
updated: 2026-12-05
---

# Knowing The Turn Budget: Requirements

## Motivation

The eval case challenges-last-month failed all five runs on mistral-medium-latest. Two runs found both answer notes with one grep, within eight steps, then read the month note by note to confirm. One ran out of allowance; the other ended on an unfinished plain reply. Of the other three, one never searched the archive and two ended on a tool call written as text.

Two rules in the plugin drove the long runs. The prompt says a question asking for a judgement has no word to grep for, so the model globs the span and reads it note by note. A month is about 37 notes, which a 20-call allowance cannot hold, even batched.

The model also never learns the allowance exists. The running-low warning goes to the panel only, so the model reads its seventeenth note as freely as its first. A model that knew the allowance could spend it on the calls that matter, and tell the user what it left unsearched instead of running out with nothing.

A grep built from the user's words alone also misses a note that carries the topic only as a tag. Narrowing the rule to one grep makes that grep's reach matter more, so it takes the vault's tags as well as the words.

## In Scope

- Every request states what is left of the turn's allowance, beside the date (D1): the calls remaining of the allowance, and what a call costs, one for the first call in a reply and half for each after it. The numbers come from the turn's IterationCounter (Engine), not from text in the prompt.
- The prompt says what to do when the span asked about will not fit: search what fits, answer from it, and say what was not searched.
- The grepping rule in the search section narrows. A question carrying a word the notes would use, such as "challenging", greps the whole span first, in one call, for that word, its near forms and its synonyms, as one alternation such as `challeng|hard|difficult|struggl|tough` (D2). Reading the span note by note is for a question no word stands for, or a grep that found nothing.
- Once that grep has found what the question asks, the model answers through answer_from_search rather than reading the rest of the span to confirm it, and names the span and the words it searched for.
- The grep miss message in src/search/search-report.ts follows the narrowed rule, since it repeats it.
- Before any grep for a topic, the model lists the vault's tags with list_tags, once per turn, and adds the tags that bear on the question to the grep's pattern, a relevant branch of a hierarchy as its prefix such as `#health/` (D3). A grep for a date, a path or a heading skips it.
- A seed eval case whose answer is reachable only through a tag, since no case today checks that route. The sample vault's #health/massage branch is the candidate.
- When the turn runs low, the same line tells the model to answer from what it has, as the panel's running-low line tells the user.

## Out Of Scope

- Separate correction allowances for a call written as text and a plain reply. One run ended on half a sentence because the first correction spent the only one. That is its own spec.
- A remaining-calls count in every tool result. The line beside the date already carries it, once per request.
- Changing the allowance setting. It already exists: maxTurnSteps (Settings), default 20 and 1 to 100, reaches ConversationTurnRunner (Engine) through TurnRunnerFactory (Engine). The message states whatever the user set, and the evals pin 20.
- The model asking the user for more allowance mid-turn. Nothing could grant it.
- The size of the allowance or the batch cost, which the archived charging-a-batch-of-calls spec set.

## Scenarios

### Every request states what is left

- Given any vault, with or without search
- When a turn has spent 6 of its 20 calls and sends its next request
- Then the message beside the date states 14 calls left of 20 and the cost of a batched call

### The release 3 prompt is unchanged

- Given a vault with no commands, no search and no skills
- When the system prompt is built
- Then it matches src/model/prompt/tests/fixtures/release-3-prompt.txt byte for byte, since the budget sits beside the date rather than in the system prompt

### A question carrying the notes' own word is answered from a grep

- Given challenges-last-month: today 2026-11-19, the swim in archived Week-44 the only challenge in the span
- When the user asks "What did I find challenging in the last month"
- Then the turn ends answered, through answer_from_search, naming the swim, in at least four of five runs

### A tag the user never said widens the grep

- Given a vault whose notes on a topic carry a tag in a word the user did not use, such as #health/massage for a question about recovery
- When the user asks about that topic over a span
- Then the turn lists the tags once before its first topic grep, and the grep's pattern includes the tag or its branch
- And the answer names the notes that carry only the tag

### The tag listing costs a passing case one call at most

- Given mornington-walk and massage-therapist, which pass today by grepping for a place and a name
- When each turn lists the tags before its first topic grep
- Then both pass as they do today, each turn spending at most one call more

### A question no word stands for still reads the notes

- Given reflections-summary
- When the user asks for a summary of last week's reflections
- Then the case passes as it does today

### Running low reaches the model

- Given a turn whose spend has crossed the running-low threshold
- When the next request goes to the model
- Then the message beside the date in that request says how many calls remain and to answer from what it has
- And the panel shows the running-low line once, as today

### A span too large is answered in part

- Given a question whose span holds more notes than the allowance can read
- When the model has spent its allowance down to the threshold
- Then the reply answers from what was read and names what was not searched

## References

### Task

- src/model/prompt/system-prompt-sections/search-section.ts - open when narrowing the grepping rule: it sends a judgement question to read every note
- src/model/prompt/date-message.ts - open first when stating the budget: the per-request message it joins (D1)
- src/engine/turn/spending/iteration-counter.ts - open when stating the allowance or the warning: the allowance, the batch cost and WARN_AT_REMAINING
- src/engine/turn/conversation-turn-runner.ts - open when routing the warning to the model: spendOn publishes it to the panel only
- src/engine/turn/model-service.ts - open when routing the count: it builds each request, and never sees TurnSpend
- src/search/search-report.ts - open when changing the miss message: WORDS_NOT_TOPICS repeats the grepping rule
- src/search/tag-reader.ts - open when wording the tag step: list_tags returns up to fifty tags with counts, and its filter matches any tag containing the text
- src/model/prompt/system-prompt-sections/search-section.ts lines on list_tags - open when wording the tag step: the existing rules already send the model to list_tags before suggesting a tag
- src/model/prompt/tests/fixtures/release-3-prompt.txt - open when the prompt changes: the byte-for-byte guard
- evals/cases/questions-about-my-notes/challenges-last-month.yaml - open when retesting: the failing case, its answer notes and decoys

### Project

- [3-decisions.md](3-decisions.md) - open for why the budget sits beside the date, why one grep then answer, and why tags before every topic grep
- [../../../evals/5-investigating-a-failure.md](../../../developer/evals/6-investigating-a-failure.md) - open when retesting: the failure modes this spec answers, and how to rerun a case
- [../../3-archived/2026-09-18b-charging-a-batch-of-calls/2-requirements.md](../2026-09-18b-charging-a-batch-of-calls/2-requirements.md) - open when wording the cost: the batch cost the prompt must state correctly

### Architecture

- [../../../architecture/5-asking-the-model.md](../../../developer/architecture/5-asking-the-model.md) - open when placing a message: what reaches one ask and in which order
