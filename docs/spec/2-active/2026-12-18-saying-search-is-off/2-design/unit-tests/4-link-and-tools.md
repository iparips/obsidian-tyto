---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: The Link And The ask_user Description

## SettingsTabOpener (Settings, new)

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

## TytoPlugin (Plugin)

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

The last case checks systemPromptText() contains `obsidian://${SETTINGS_TAB_ACTION}`, so the prompt and the handler cannot drift apart. It lands in build step 3, once the link is in the prompt; the first two land in step 1.

## ToolCatalogue (Engine)

### offer

Tests in src/engine/tools/schemas/tests/tool-catalogue.test.ts, under "when searching is off" and "when searching is on".

```text
offered schemas, each through ToolCatalogue.describeForSearch, then the skills map as today
ToolCatalogue.describeForSearch: ask_user with search off -> ASK_USER_WITHOUT_SEARCH_SCHEMA, else unchanged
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
