---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: The Link, The Tools And The Eval Harness

## SettingsTabOpener

### open

Tests in src/settings/views/obsidian/tests/settings-tab-opener.test.ts (new). The app is a plain object, cast to App (Obsidian), holding a setting that records its calls.

```text
if app.setting lacks open or openTabById: return
app.setting.open()
app.setting.openTabById(pluginId)
```

```text
app exposes setting
  opens the settings window, then selects the tab with the plugin's id
app has no setting
  does nothing, and throws nothing
setting lacks openTabById
  does nothing, and throws nothing
```

## TytoPlugin

### onload

Tests in src/tests/main.test.ts, under onload.

```text
registerObsidianProtocolHandler(SETTINGS_TAB_ACTION, () => SettingsTabOpener.open(app, manifest.id))
```

```text
when Obsidian follows obsidian://tyto-settings
  registers a handler for tyto-settings
  the handler opens the settings on the tab named by the manifest id
the action it registers
  is the one the search-off prompt links to
```

The last case checks systemPromptText() contains `obsidian://${SETTINGS_TAB_ACTION}`, so the prompt and the handler cannot drift apart.

## ToolCatalogue

### offer

Tests in src/engine/tools/schemas/tests/tool-catalogue.test.ts, under "when searching is off" and "when searching is on".

```text
offered schemas, each through describeForSearch, then the skills map as today
describeForSearch: ask_user with search off -> ASK_USER_WITHOUT_SEARCH_SCHEMA, else unchanged
```

```text
search off, commands allowed
  offers ask_user with a description naming neither search nor choose_note
  keeps ask_user's parameters
search on
  offers ask_user with today's description
search off, no commands
  offers no ask_user, as today
```

## GivenParser

### parse

Tests in src/testUtils/evals/case/parse/tests/eval-case-parser.test.ts, and the malformed case in eval-case-parser-malformed.test.ts.

```text
searchEnabled = has('search_enabled') ? readBoolean('search_enabled') : true
```

```text
complete case
  reads search_enabled: false into searchEnabled
case giving only the required fields
  defaults searchEnabled to true
search_enabled not true or false
  fails naming given.search_enabled
```

The complete-case test gains search_enabled: false in its given and searchEnabled: false in its expected case; the defaults test adds searchEnabled to the values it lists.

## EvalSettings

### build

Tests in src/testUtils/evals/run/tests/eval-settings.test.ts.

```text
searchEnabled: evalCase.searchEnabled
```

```text
case giving nothing
  turns search on, as the suite-settings test already asserts
case turning search off
  turns search off
```

## GivenSection

### build

Tests in src/testUtils/evals/results/tests/given-section.test.ts.

```text
after the open mode line: "- Search: off" when not searchEnabled
```

```text
case turning search off
  prints "- Search: off" after the open mode
case leaving search on
  prints no search line, as today
```
