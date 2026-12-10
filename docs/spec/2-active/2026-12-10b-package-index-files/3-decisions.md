---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Decisions

## Requirements

### Decisions

### D1: Where do public classes in a models or views folder get listed? [resolved 2026-12-10]

Models are exempt: they get no index, the package index does not list them, and code outside the package keeps importing them by file path. The user: what a models folder holds is used across packages by its nature.

Views get an index of their own, listing the package's top-level view. The user: each package's views form a hierarchy under one top-level view, which is the one to export. Today that is SessionView (Session Views), which renders SessionPanel, and TytoSettingsTab (Settings Views), which renders AllowListEditor. The views index also carries the values main.ts and wiring take from there: VIEW_TYPE_SESSION, the owl icon, SessionPanelProps and AllowListEditorInputs.

The package index does not re-export the views index. If it did, anything importing src/session would also load Preact and Obsidian's view classes, which the rule that only views import Preact exists to prevent.

QuestionRequest (Session Views) is read by src/session/turn-askers-service.ts, outside views but inside its package, so it is not on the public list. That a view type is read by a service is a placement question for a separate change.

Code outside its package imports from these models folders: shared/models, session/models, search/models, commands/models, model/providers/models and session/transcript/models. From views, only main.ts and wiring import, from session/views and settings/views.

The options weighed were the package index re-exporting both, or each folder getting its own index. The answer takes the second for views and neither for models.

### D2: Must imports go through the index, enforced by lint? [resolved 2026-12-10]

Enforced by a lint rule. The user.

The aim is a file tree that explains itself. An index can serve that as documentation alone, or it can be the only way into the package.

Scenario: a developer adds a class to engine that session needs, and imports it by file path.

- Documentation only: the import works, and engine's index does not list the class. The index drifts from what the package really offers, and nothing says so.
- Enforced: lint fails the import until the class is added to engine's index. The index stays a true list, at the cost of rewriting every cross-package import once: 466 imports in 134 files, 68 of them production and 66 tests.

| Option                  | Cost                                          |
| ----------------------- | --------------------------------------------- |
| Documentation only      | Indexes go stale silently                     |
| Enforced by a lint rule | A one-off sweep of every cross-package import |

Decides whether the import sweep and the lint rule are in scope.

Recommend enforced: an index nobody imports through is wrong within a few merges.

### D3: Does wiring import through the index too? [resolved 2026-12-10]

Wiring is included: it imports through the index like every other package. The user.

Wiring constructs classes from every package, including ones no other package touches, such as each tool in engine/tools.

Scenario: wiring builds the tools engine dispatches to.

- Wiring included: each tool class appears in engine's index, so the index lists everything wiring assembles.
- Wiring exempt: wiring keeps importing by file path, and engine's index lists only what other packages use.

| Option          | Cost                                                  |
| --------------- | ----------------------------------------------------- |
| Wiring included | Longer indexes, listing construction-only classes     |
| Wiring exempt   | A second exemption in the lint rule, beside testUtils |

Recommend wiring included: what wiring builds is the package's public surface, and the reader browsing the tree should see it.

### D5: Do the two existing index files keep their code? [resolved 2026-12-10]

Move the code out. The user.

src/recorder/index.ts holds Recorder and Utterance (Recorder), and src/model/prompt/index.ts holds PromptFactory (Model Prompt).

- Move the code out: recorder.ts and prompt-factory.ts hold the classes, and every index.ts reads the same way, as a list.
- Keep it: two indexes hold code, and a reader cannot tell from the tree which kind of index they are opening.

Recommend moving the code out.

### D6: Is a subfolder's index an entry point for other packages? [resolved 2026-12-10]

One entry per package. The user: it reads most easily. It is also the easier rule to enforce: a fixed pattern per package, allowing the package's index, its views index and its models by path. Allowing subfolder indexes would need the rule to know which folders have one, which the existing rule cannot express.

Several subfolders are imported from outside their package. src/engine/turn alone is imported by 10 files outside engine, such as src/wiring/engine-factory.ts. Each gets an index, but the requirements do not say whether other packages may import from it or only from the package's own index.

Scenario: session needs a class from src/engine/turn.

- One entry per package: session imports it from ../engine. engine/index.ts re-exports what engine/turn/index.ts lists. The lint rule allows a package's index and nothing below it, apart from models and views.
- Subfolder entries too: session imports it from ../engine/turn. engine/index.ts lists only what sits at engine's root. The lint rule allows any folder's index and rejects a path past one.

| Option                | Cost                                                                    |
| --------------------- | ----------------------------------------------------------------------- |
| One entry per package | The package index lists everything public, so it grows longest          |
| Subfolder entries too | A reader browsing a package opens several indexes to see what it offers |

Blocks writing the indexes and the lint rule.

Recommend one entry per package. The aim is a package that makes sense from the tree, and one list per package serves it; the subfolder indexes still show each folder's part.

### Assumptions

- testUtils gets no index and is not checked by the lint rule. Only tests import it, and the overview leaves its status open. If it is later made a second wiring package, it falls under D3's answer.

## Design

### Decisions

### D7: Does an index.ts count against the 10-file folder limit? [open]

The overview limits a folder to 10 files and exempts tests. Adding an index puts engine/tools at 11 files, the one folder the change pushes over.

Scenario: a developer adds a tool service to engine/tools after this change.

- Exempt: the folder reads as 10 files plus its index, and the developer can add one more file before splitting.
- Counted: engine/tools is over the limit the moment the index lands, and the next tool forces a split of the folder first.

| Option  | Cost                                                               |
| ------- | ------------------------------------------------------------------ |
| Exempt  | One more exemption in the Size rule                                |
| Counted | engine/tools needs splitting, a change this spec puts out of scope |

Does not block the build: the answer changes one sentence in the overview's Size section, which the design writes as for exempt. Recommend exempt: an index lists the folder rather than adding to it, as a test checks the folder rather than adding to it.

### D8: Which rule carries the import ban? [resolved 2026-12-10]

ESLint's base no-restricted-imports, which obsidianmd's config turns off. The design: obsidianmd sets the typescript-eslint version of the rule with its own bans, and a second block for it replaces them. The base rule has its own options, so it bans past-index imports with no copy of obsidianmd's list. [design/3-lint-rule.md](design/3-lint-rule.md) has the comparison and the probe that confirmed both rules fire on one file.

### D9: Where do ChatMessage, ChatTurn and ToolCall come from once types.ts is not an entry? [resolved 2026-12-10]

From their models files by path. The design, following D1. src/model/providers/types.ts re-exports the three models, and 60 files outside model import them through it. The model index does not list them, since D1 keeps models off every index, so the sweep sends each importer to the models file. types.ts keeps its re-export for model's own files.

### D10: Does the sweep merge a file's imports from one package? [resolved 2026-12-10]

Yes, into one statement per entry. The design: no lint rule requires it, and one statement per package reads as the file's dependencies at a glance. Its cost is a longer line, which prettier wraps.

### Assumptions

- An index never reaches back into a package that is loading it, so no class is read before it is defined. Both package cycles are closed, and the only file-level cycle in production code, types.ts with chat-message.ts and chat-turn.ts, carries types alone, which the bundler drops. If a "Cannot access X before initialization" error appears at load, an index or a file imports its own package's index, which the lint rule's second pattern exists to stop.
- The script's list is the index content to commit. It was run on 2026-12-10 against the tree the prerequisite left. If imports move before the build, the list moves with them, and the table in design/2-indexes.md goes stale rather than wrong.
