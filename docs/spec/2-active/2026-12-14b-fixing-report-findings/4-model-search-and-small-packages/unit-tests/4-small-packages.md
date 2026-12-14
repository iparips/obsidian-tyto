---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Settings, Agents, Commands, Recorder And Skills

## TytoSettingsTab

### apiKeyDefinition

Test file: src/settings/views/obsidian/tests/settings-tab.test.tsx, new cases.

```text
render(setting)
  setting.addText(text => mask the input; show the stored key; save a change)
```

```text
the api key row renders
  masks its input as a password
  shows the stored key
  when the user types a key
    saves it through the plugin
```

Run against a local fake Setting whose addText hands over a fake text component, cast to Setting. These close the coverage findings at lines 45 to 49.

### saveAllowList

Same test file, new cases.

```text
saveAllowList(entries)
  await host.updateSettings({ commandAllowList: entries })
  re-render the editor from the settings now stored
```

```text
the allow list editor changes its entries
  saves them through the plugin
  re-renders the editor with the saved list
```

Driven inside the allow-list row's existing beforeEach: find the textarea with `within(setting.settingEl)` and fire `fireEvent.input` on it. `screen` cannot reach it, since the mock Setting's settingEl is not attached to the document. This closes the findings at lines 87 and 94.

## useEntriesDraft And AllowedEntries

### useEntriesDraft (new), AllowedEntries

Test file: src/settings/views/tests/AllowedEntries.test.tsx, unchanged. It renders the component, so each branch the hook took over stays reached: a typed draft publishing trimmed entries, the draft following new settings, and validation on blur.

## CommandMatches And CommandPicker

### CommandMatches (new), CommandPicker

Test file: src/settings/views/tests/CommandPicker.test.tsx, unchanged. It covers the matches rendering, adding one and the overflow note through the picker.

## VaultFiles

### readCached

Test file: src/shared/tests/vault-files.test.ts (new), against a FakeVault; the failed read spies on its cachedRead with `vi.spyOn(vault, 'cachedRead').mockRejectedValue(new Error())`, since FakeVault never throws.

```text
a file at the path
  returns its contents
no file at the path
  returns null
a read that fails
  returns null
```

## AgentsMdRepository

### readFolder

Test file: src/agents/tests/agents-md-repository-fallback.test.ts, unchanged.

```text
readFolder(folder)
  agents = read AGENTS.md
  if agents not null: return fileOf(AGENTS.md, agents), null for blank
  claude = read CLAUDE.md
  return claude null ? null : fileOf(CLAUDE.md, claude)
```

Its cases at lines 20, 26, 40, 44, 62 and 68 reach each branch; 68, a blank AGENTS.md suppressing the CLAUDE.md, is the one a `??` rewrite would fail.

## MarkdownViews

### findShowing

Test file: src/commands/tests/markdown-views.test.ts (new).

```text
findShowing(workspace, path)
  markdown leaves -> their views -> MarkdownView instances -> those showing path
```

```text
a markdown view shows the path
  returns that view
a markdown view shows another path
  returns nothing
a deferred leaf, whose view is not a MarkdownView
  returns nothing rather than throwing
```

Built on src/testUtils/obsidian/fake-markdown-leaves.ts.

## OpenedNoteWait

### forOpen and hasEditor

Test file: src/commands/tests/opened-note-wait.test.ts, unchanged. Renaming run and resolve changes no branch, and its cases still reach the editor check through forOpen.

## Recorder.stop And SkillFrontmatterParser.parse

No new cases: recorder.test.ts and skill-frontmatter.test.ts cover both, the latter importing the parser from its new file.
