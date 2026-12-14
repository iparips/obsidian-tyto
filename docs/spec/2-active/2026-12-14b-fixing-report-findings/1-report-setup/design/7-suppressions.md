---
created: 2026-12-14
updated: 2026-12-14
---

# ESLint Suppressions For Sub-spec 6

This sub-spec adds no eslint-disable comment. The main lint does not run the report-only rules, so a comment fails it as an unused directive or an unknown rule until sub-spec 6 promotes them. Sub-spec 6 adds these when it does. Each stands only if its decision is taken as recommended.

| File                                   | Line                     | Rule                         | Reason                                                       | Decision |
| -------------------------------------- | ------------------------ | ---------------------------- | ------------------------------------------------------------ | -------- |
| src/testUtils/\_\_mocks\_\_/obsidian.ts | around the eight classes | max-classes-per-file         | Stands in for one module; a split only moves lines           | D1.1     |
| src/testUtils/transcript-documents.ts  | twoSteps, line 61 today  | tests/max-lines-per-function | One fixture literal, read whole; a split adds a part called once | D1.2 |
| src/testUtils/obsidian/fake-markdown-leaf.ts | constructor, line 12 today | max-params             | Only if D1.3 is answered suppress rather than LeafListener   | D1.3     |
| src/testUtils/transcript-documents.ts  | documentOf, line 34 today | tests/max-lines-per-function | Only if D1.4 is answered suppress rather than TranscriptCase | D1.4     |

The mock's suppression needs a disable and enable pair: eslint-comments' disable-enable-pair rule rejects an unpaired file-level disable. The fallow-ignore-file comments of D14 are not listed: they land in this sub-spec's build.
