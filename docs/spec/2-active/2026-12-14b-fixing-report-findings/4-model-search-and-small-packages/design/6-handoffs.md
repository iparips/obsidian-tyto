---
created: 2026-12-14
updated: 2026-12-14
---

# Handoffs: Other Sub-specs' Files And Union Members

What this sub-spec edits outside its eight packages.

## Edits In Other Sub-specs' Files

Each is a call site or an import, which the parent's assumption resolves by hand at merge. None reshapes logic.

| File                                                                          | Owner | Edit                                                                                                                     |
| ----------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------ |
| src/engine/tools/search-tools-service.ts                                      | 2     | requestOf builds a GrepNarrowing; GrepRequest and GrepHits imported from '../../search', TagListing from its models path |
| src/engine/turn/repositories/paths-returned-by-vault-repository.ts            | 2     | SearchHit imported from '../../search', in commit 8 with the move                                                        |
| src/engine/tools/tests/harness-tools-open.test.ts                             | 2     | SearchHit import repointed in commit 8; two SearchHits built with a MatchTally in commit 11                              |
| src/engine/turn/repositories/tests/paths-returned-by-vault-repository.test.ts | 2     | Import repointed in commit 8; aHit builds with a MatchTally in commit 11                                                 |

D4.1's edits in engine and the eval harness are listed in [8-model-request.md](8-model-request.md).

## choiceOffered Deleted

Per D4.8. Nothing in production withholds the tool: engine-factory.ts passes true, with a comment saying the parameter stays only to carry the search gate, and the open-mode setting now acts in TurnAskersService instead. Only one test sets it false. Sub-spec 2 is on main, so these engine files are free to edit. The build found engine-factory.ts's argument, which this table first missed.

| File                                                  | Edit                                                                                                                                  |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| src/wiring/engine-factory.ts                          | Drop the `true` argument and its comment from the HarnessToolsService construction                                                    |
| src/engine/tools/harness-tools-service.ts             | Delete the choiceOffered constructor parameter and its comment, lines 30-33; getToolCallSchemas stops passing it                      |
| src/engine/tools/schemas/tool-catalogue.ts            | Delete the parameter from forCapabilities and isOffered, with its comment; choose_note is offered where search is enabled             |
| src/engine/tools/schemas/tests/tool-catalogue.test.ts | Drop the third argument at lines 7 and 18                                                                                             |
| src/testUtils/engine/harness-builder.ts               | Delete choiceOffered from the parts type, the defaults and the constructor call, lines 28, 41 and 61                                  |
| src/engine/tools/tests/harness-tools-choose.test.ts   | toolsOf loses its second parameter; delete the withheld test at 158; the describe at 157 and its comment at 155 name the offered tool |

## Suppressions Sub-spec 6 Lands

Listed in [7-suppressions.md](7-suppressions.md).

## fallow Comments This Sub-spec Lands

- mistral-provider.ts's fetch: a next-line security ignore saying the origin is API_BASE and both callers pass a literal path (D3).
