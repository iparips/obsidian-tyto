---
created: 2026-12-14
updated: 2026-12-14
---

# ESLint Suppressions For Sub-spec 6

ESLint disable comments cannot land before sub-spec 6 promotes the rules: today's lint fails an unused directive. Each row is the comment sub-spec 6 adds once the decision is answered suppress.

| File                                                                 | Line today       | Rule                               | Reason                                          | Decision |
| -------------------------------------------------------------------- | ---------------- | ---------------------------------- | ----------------------------------------------- | -------- |
| model/providers/server-sent-events.ts                                | 8, 20            | no-restricted-syntax               | An async stream has no forEach                  | D4.6     |
| model/providers/server-sent-events.ts                                | 10, 11           | max-depth                          | The ifs read one event inside the stream loop   | D4.6     |
| model/providers/mistral-provider.ts                                  | 85               | no-restricted-syntax               | An async stream has no forEach                  | D4.6     |
| model/providers/mistral-provider.ts                                  | 45               | max-params                         | Only if D4.1 is answered suppress               | D4.1     |
| shared/models/outcome.ts                                             | file             | max-classes-per-file               | A union and its states read together            | D4.3     |
| model/providers/models/stream-timing.ts                              | file             | max-classes-per-file               | A union and its states read together            | D4.3     |
| model/model-request.ts                                               | 14               | max-params                         | The value exists to carry these together        | D4.4     |
| model/providers/models/chat-message.ts                               | 9                | max-params                         | Private, built only through named factories     | D4.4     |
| model/calendar-span.ts                                               | 9                | max-params                         | Private, built only through named factories     | D4.4     |
| search/grep/grep-hits.ts                                             | 7                | max-params                         | Each field is a separate fact the report states | D4.4     |
| search/grep/note-grep.ts                                             | searched, capped | max-params, max-lines-per-function | They pass GrepHits' facts through               | D4.4     |
| model/prompt/system-prompt-sections/models-role.ts, skill-section.ts | build, rules     | max-lines-per-function             | The length is prompt text with no headings      | D4.5     |
| settings/views/obsidian/settings-tab.tsx                             | 47               | no-param-reassign                  | Obsidian hands the component over to configure  | D4.7     |

Line numbers move with the build; sub-spec 6 finds each by the code named.
