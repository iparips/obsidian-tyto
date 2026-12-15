---
created: 2026-12-14
updated: 2026-12-14
---

# ESLint Suppression For Sub-spec 6

This sub-spec adds no eslint-disable comment. The main lint does not run the report-only rules, so a comment fails it as an unused directive or an unknown rule until sub-spec 6 promotes them. Sub-spec 6 adds it when it does. D1.1, D1.3 and D1.4 were answered with fixes, so one suppression is left.

| File                                  | Line                    | Rule                         | Reason                                           | Decision |
| ------------------------------------- | ----------------------- | ---------------------------- | ------------------------------------------------ | -------- |
| src/testUtils/transcript-documents.ts | twoSteps, line 61 today | tests/max-lines-per-function | One fixture literal, easy enough to follow whole | D1.2     |

The fallow-ignore-file comments of D14 are not listed: they land in this sub-spec's build.
