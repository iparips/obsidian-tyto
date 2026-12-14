# Test Coverage: Settings, Shared, Agents And Commands

## TytoSettingsTab (Settings)

```text
apiKeyDefinition.render
  mask with setAttribute('type', 'password')           [y]
  show the stored key                                  [y]
  save a typed key                                     [y]
saveAllowList: save, then re-render from settings      [y] [y]
```

Tests: settings-tab.test.tsx, new cases.

## useEntriesDraft, CommandQuery and CommandMatches (Settings, new)

```text
useEntriesDraft: publish trimmed entries               [y]
                 draft follows new settings            [y]
                 validate on blur                      [y]
CommandQuery: typed query reaches the picker           [y]
CommandMatches: rows | overflow note                   [y] [y]
```

Tests: AllowedEntries.test.tsx and CommandPicker.test.tsx, unchanged.

## VaultFiles (Shared, new)

```text
readCached: file -> contents | no file -> null | read throws -> null   [y] [y] [y]
```

Tests: vault-files.test.ts.

## AgentsMdRepository.readFolder (Agents)

```text
AGENTS.md reads -> fileOf, null when blank             [y]
AGENTS.md absent -> CLAUDE.md read -> fileOf | null    [y] [y]
```

Tests: agents-md-repository-fallback.test.ts, unchanged; its blank-AGENTS.md case guards the precedence.

## MarkdownViews (Commands, new)

```text
findShowing: view on path | other path | deferred leaf   [y] [y] [y]
```

Tests: markdown-views.test.ts; OpenedNoteWait and NoteOpener through their own tests.
