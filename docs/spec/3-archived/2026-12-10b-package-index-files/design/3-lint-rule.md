---
created: 2026-12-10
updated: 2026-12-10
---

# The Lint Rule

ESLint's own no-restricted-imports carries the rule, beside the obsidianmd bans rather than merged into them. Its two patterns read the import's path as written, so a file is told inside or outside a package from that path alone.

## Why The Base Rule, Not A Merge

eslint-plugin-obsidianmd's recommended config sets @typescript-eslint/no-restricted-imports to warn, with a paths list banning axios, superagent, got, ofetch, ky, node-fetch and moment. `eslint --print-config src/engine/edit-engine.ts` shows it. A second block for that rule replaces the list, as the requirements review proved.

The same config sets ESLint's base no-restricted-imports to off. It is a separate rule with its own options, so turning it on leaves the obsidianmd list untouched. A probe config confirmed both fire on one file: axios drew the obsidianmd warning and a deep engine import drew the new error.

| Option                                              | Cost                                                                                                                                                |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Merge into @typescript-eslint/no-restricted-imports | Copies obsidianmd's list into this config, or reads it out of the plugin's internals; an upgrade's new ban is lost or depends on the plugin's shape |
| ESLint's base no-restricted-imports                 | None found. allowTypeImports, the one option the typescript-eslint version adds, is not needed: a type crosses through the index like a value       |

The base rule checks import, import type and export-from statements alike, which the probe confirmed for each.

## The Block

Added to eslint.config.mjs after the `files: ['**/*.{ts,cts,mts,tsx}']` block, so it lands after the spread of obsidianmd's config that turns the rule off.

```javascript
import { readdirSync } from 'node:fs'
import obsidianmd from 'eslint-plugin-obsidianmd'

// Every folder under src is a package, entered through its index.ts. testUtils
// is the exception: it has no index, and tests import it by path.
const PACKAGES = readdirSync(`${import.meta.dirname}/src`, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== 'testUtils')
  .map((entry) => entry.name)
  .join('|')
```

```javascript
  {
    // Code outside a package enters it through its index, which lists what it
    // offers. Models are imported by path, and views through views/index.ts.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/testUtils/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: `^(\\.{1,2}/)+(${PACKAGES})/(?!([^/]+/)*models/)(?!views$)`,
              message: "Import from the package's index, a models file or the views index.",
            },
            {
              regex: '^(\\.{1,2}/)*\\.{1,2}(/index)?$',
              message: 'A package never imports its own index. Import the file.',
            },
          ],
        },
      ],
    },
  },
```

PACKAGES is read from the folder, so a package added later falls under the rule with no edit here. Linting eslint.config.mjs itself raised nothing for the node:fs import, so the Node-only block at the top needs no new entry.

## How A File Inside A Package Is Told From One Outside

The first pattern matches a relative path that climbs, then names a package folder, then goes on past it. A path between two files of one package never names that package's folder, because it climbs no higher than the package root. So the same pattern is a cross-package check from outside and passes everything inside.

That holds because no subfolder anywhere in src shares a package's name. The folders were listed on 2026-12-10 to confirm it. A subfolder named after a package, such as engine/search, would make imports into it from inside engine fail the rule, and is the thing to avoid.

The pattern allows three things past a package folder:

- A path with a models folder anywhere after the package name, such as ../model/providers/models/chat-message.
- The views folder itself, ../session/views, and nothing below it.
- Nothing else. ../engine/index fails too: a package is imported as ../engine.

The second pattern catches a file importing its own package's index: '.', './index', '..', '../..' and so on. Any path ending in a dot-folder is an ancestor's index, and an ancestor is always inside the importing file's own package. An index importing a subfolder's index, './turn', does not match.

## What Each Pattern Was Checked Against

A probe config ran both patterns over files at each depth. Each line was checked by feeding one import into a real file's path with `--stdin --stdin-filename`.

| Importing file                         | Import                                 | Result   |
| -------------------------------------- | -------------------------------------- | -------- |
| src/session/session-progress.ts        | ../engine/turn/ending/turn-result      | rejected |
| src/session/session-progress.ts        | ../engine                              | allowed  |
| src/session/session-progress.ts        | ../engine/index                        | rejected |
| src/session/session-progress.ts        | ../model/providers/models/tool-call    | allowed  |
| src/session/session-progress.ts        | ../shared/models/outcome               | allowed  |
| src/wiring/session-leaf.ts             | ../session/views                       | allowed  |
| src/wiring/session-leaf.ts             | ../session/views/obsidian/session-view | rejected |
| src/main.ts                            | ./wiring/plugin-scope                  | rejected |
| src/main.ts                            | ./session/views                        | allowed  |
| src/engine/tests/edit-engine.test.ts   | ../../testUtils/fakes                  | allowed  |
| src/engine/tests/edit-engine.test.ts   | ../turn/turn-runner-factory            | allowed  |
| src/engine/tests/edit-engine.test.ts   | ../../model/turn-budget                | rejected |
| src/engine/turn/turn-runner-factory.ts | .. and ../..                           | rejected |
| src/engine/edit-engine.ts              | . and ./index                          | rejected |
| src/testUtils/builders.ts              | ../engine/turn/turn-result             | allowed  |
| src/session/views/SessionPanel.tsx     | ../../engine/turn/x                    | rejected |

On today's tree the rule reports 466 imports in 134 files: 68 production, 66 tests. Two of the 466 are the own-index pattern, prompt-factory.test.ts and recorder.test.ts importing '..', which D5's moves fix. After the trial sweep, `eslint . --max-warnings 0` passed with the block in place.
