---
created: 2026-12-04
updated: 2026-12-04
---

# Review Parity With Open Or Create File: Unit Tests

The plan for [5-design-review-parity.md](5-design-review-parity.md). Every existing test under src/session/views/tests, src/session/views/hooks/tests and src/settings/views/tests moves to @testing-library/preact unchanged in intent; this file holds only the cases the swap adds or leans on.

No case may blur the field before asserting: no tab, no click elsewhere, no Send click. That is what makes a missed onInput fail.

## InputRow (Session Views)

### draft field, onInput

```text
draft field gains a character
  props.onDraftChange(currentTarget.value)
```

Tested through SessionPanel.test.tsx, which owns the draft state:

```text
when typing
  sends the typed text on Enter while idle, with the field still focused (new)
when asked a question
  answers with the typed text when the user sends while asking (existing, :705)
```

## CommandPicker (Settings Views)

### query field, onInput

```text
query field gains a character
  setQuery(currentTarget.value)
```

```text
when a query is typed
  lists the matching commands before the field loses focus (existing, the type helper pastes and asserts)
  narrows the matches with each character typed (new)
```

## AllowedEntries (Settings Views)

### textarea, onInput

```text
textarea gains a character
  publish(currentTarget.value)
validation stays on blur
```

```text
when the user edits the entries
  publishes one entry per line when several lines are entered (existing, :36)
  publishes on each keystroke, before the field loses focus (new: types "ab", expects ["a"] then ["ab"])
when the field loses focus
  shows an error for an entry that is refused (existing, unchanged)
```

## SessionView (Session Views)

### onOpen and onClose

```text
onOpen: container = contentEl; renderPanel
renderPanel: no container or no props -> return; render(<SessionPanel key=...>, container)
onClose: render(null, container); container = null
```

```text
when the leaf reopens with a session left behind
  renders the panel into the view's content element (new)
when the view closes
  empties the content element (new)
  renders nothing on a bind after closing (new)
```

The afterEach comment about React's scheduler is rewritten for Preact; the onClose it explains stays.

## TytoSettingsTab (Settings Views)

### mountAllowListEditor

```text
container = settingEl.createDiv(); render editor into it
cleanup: render(null, container); container = null
```

```text
when the allow list row renders
  mounts the editor in a div under the row (new)
when Obsidian tears the row down
  empties the editor's div (new)
```

## Tests That Need A Wait After Unmount

Preact 11 runs effect cleanups after render(null) returns. Each of these asserts on a cleanup straight after unmount, and gains a waitFor with its assertion unchanged:

- EntryText.test.tsx:58
- useRecordingLevel.test.ts:248

SessionPanelRecording.test.tsx:200 already waits, and :260 passes without a wait, so neither changes.

## Not Unit Tested

- install's copy_plugin is a shell script with no suite. Its check is in [4-acceptance-criteria.md](4-acceptance-criteria.md).
- build.yml's trigger runs only on GitHub, so it is checked by a real release.
- The main.ts activeDocument change and the window.cancelAnimationFrame change are lint fixes with no behaviour to assert.
