---
created: 2026-12-14
updated: 2026-12-14
---

# ESLint Suppressions For Sub-spec 6

ESLint disable comments cannot land before sub-spec 6 promotes the rules: today's lint fails an unused directive. Each row is the comment sub-spec 6 adds once the decision is answered suppress.

| File                                                 | Line after build | Rule                               | Reason                                           | Decision |
| ---------------------------------------------------- | ---------------- | ---------------------------------- | ------------------------------------------------ | -------- |
| model/providers/server-sent-events.ts                | 8, 20            | no-restricted-syntax               | An async stream has no forEach                   | D4.6     |
| model/providers/server-sent-events.ts                | 10, 11           | max-depth                          | yield and return must sit in the generator       | D4.6     |
| model/providers/mistral-provider.ts                  | 86               | no-restricted-syntax               | An async stream has no forEach                   | D4.6     |
| shared/models/outcome.ts                             | file             | max-classes-per-file               | A union and its states read together             | D4.3     |
| model/providers/models/stream-timing.ts              | file             | max-classes-per-file               | A union and its states read together             | D4.3     |
| model/providers/models/chat-message.ts               | 9                | max-params                         | Private, built only through named factories      | D4.4     |
| search/grep/grep-hits.ts                             | 8                | max-params                         | Each field is a separate fact the report states  | D4.4     |
| search/grep/note-grep.ts                             | searched, capped | max-params, max-lines-per-function | They pass GrepHits' facts through                | D4.4     |
| model/prompt/system-prompt-sections/skill-section.ts | rules            | max-lines-per-function             | One subject, each paragraph building on the last | D4.5     |

Line numbers are those after this sub-spec's build; sub-spec 6 finds each by the code named. recorder.test.ts's onstop and ondataavailable are D13's, not listed here.
