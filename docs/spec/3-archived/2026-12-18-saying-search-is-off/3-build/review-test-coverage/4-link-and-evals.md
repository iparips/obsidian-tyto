---
created: 2026-12-18
updated: 2026-12-18
---

# Test Coverage: The Settings Link And The Eval Harness

## SettingsTabOpener (Settings, new)

### open

```text
[y] no app.setting: return
[n] app.setting without open: return
[y] app.setting without openTabById: return
[y] app.setting.open(), then app.setting.openTabById(pluginId)
```

- settings-tab-opener.test.ts: the call order with the plugin id, an app with no setting, and a setting lacking openTabById

Gaps: a setting lacking open is untested. It is the same guard expression as the openTabById case.

## TytoPlugin (Plugin)

### onload

```text
[y] registerObsidianProtocolHandler(SETTINGS_TAB_ACTION, handler)
[y] handler: SettingsTabOpener.open(app, manifest.id)
```

- main.test.ts, when Obsidian follows obsidian://tyto-settings: one handler registered for tyto-settings, which opens the tab the manifest id names
- main.test.ts: the search-off prompt carries obsidian://tyto-settings, so the prompt and the handler cannot drift apart

Gaps: Obsidian following the rendered link is the acceptance check's, on desktop and a phone.

## GivenParser (Evals)

### parse and parseSearchEnabled

```text
[y] search_enabled absent: true
[y] search_enabled present: CaseFields.readBoolean
[y]   not a boolean: fails naming given.search_enabled
```

- eval-case-parser.test.ts: the complete case reads false, the minimal case defaults to true
- eval-case-parser-malformed.test.ts: search_enabled: off fails naming the field
- seed-cases.test.ts: the three new cases parse

Gaps: none.

## EvalSettings (Evals)

### build

```text
[y] searchEnabled: evalCase.searchEnabled
```

- eval-settings.test.ts: a case turning search off turns it off; the existing suite-settings test holds the default on

Gaps: none.

## GivenSection (Evals)

### build

```text
[y] not searchEnabled: "- Search: off" after the open mode line
[y] searchEnabled: no line
```

- given-section.test.ts: the search-off line in place, and the existing minimal case without it

Gaps: none.
