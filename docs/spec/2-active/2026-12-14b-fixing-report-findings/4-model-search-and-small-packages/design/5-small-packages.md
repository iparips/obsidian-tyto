---
created: 2026-12-14
updated: 2026-12-14
---

# Settings, Skills, Agents, Commands, Recorder And Shared

Eleven files across six small packages. Paths are under src.

## Findings And Their Fixes

| File                                                       | Finding                                     | Fix                                             | Gain     |
| ---------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------- | -------- |
| settings/views/obsidian/settings-tab.tsx                   | apiKey render and saveAllowList untested    | Tests                                           | T        |
| settings/views/obsidian/settings-tab.tsx                   | no-param-reassign, line 47                  | `text.inputEl.setAttribute('type', 'password')` | M (D4.7) |
| settings/views/AllowedEntries.tsx                          | component, 27 lines                         | Extract useEntriesDraft                         | R        |
| settings/views/CommandPicker.tsx                           | component, 31 lines                         | Extract CommandMatches and CommandQuery         | R        |
| skills/skill-frontmatter.ts                                | two classes; SkillFrontmatter unused export | SkillFrontmatterParser to its own file          | R        |
| skills/skill-repository.ts, agents/agents-md-repository.ts | readFile clone                              | VaultFiles.readCached in shared                 | C (D4.2) |
| agents/agents-md-repository.ts                             | loop, line 46; max-depth, line 48           | Two reads in precedence order                   | R        |
| commands/opened-note-wait.ts                               | clone with engine's note-opener.ts          | MarkdownViews.findShowing, both callers         | C        |
| commands/opened-note-wait.ts                               | run, resolve                                | runFn, resolveFn                                | M        |
| recorder/recorder.ts                                       | resolve, line 23                            | resolveFn                                       | M        |
| shared/models/outcome.ts                                   | four classes                                | Suppress                                        | S (D4.3) |

## useEntriesDraft

| Today                                                                                  | New                                                                |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| AllowedEntries holds draft and errors state, the settings effect, publish and validate | useEntriesDraft holds them; AllowedEntries renders what it returns |
| entriesOf and errorsOf at the foot of AllowedEntries.tsx                               | Move with the hook, their only reader                              |

Gain R: the draft that follows settings while keeping what the user typed is one concept, and its two comments explain it. It goes in a new settings/views/hooks/ folder, as session/views/hooks holds session's.

```typescript
// settings/views/hooks/useEntriesDraft.ts (new)
export interface EntriesDraft {
  draft: string
  errors: readonly string[]
  publishFn: (text: string) => void
  validateFn: () => void
}

export const useEntriesDraft = (
  entries: readonly string[],
  onChange: (entries: string[]) => void,
): EntriesDraft
```

An interface rather than a class, since a hook's return is a shape Preact code destructures. The two callbacks take the Fn suffix, since the naming rule checks type properties.

## CommandMatches

| Today                                                                       | New                                                    |
| --------------------------------------------------------------------------- | ------------------------------------------------------ |
| CommandPicker renders the query input, the match list and the overflow note | CommandPicker renders the input and `<CommandMatches>` |

```typescript
// settings/views/CommandMatches.tsx (new)
interface CommandMatchesProps {
  results: SearchResults
  onAdd: (commandId: string) => void
}

export const CommandMatches = ({ results, onAdd }: CommandMatchesProps) => JSX.Element
```

Gain R: the picker reads as a query and its matches. CommandMatches alone left the picker at 22 lines, so the query's label and input go to CommandQuery too, taking the query and an onInput callback. settings/views holds 8 files after, beside the new hooks folder.

## skill-frontmatter.ts

SkillFrontmatterParser, BLOCK and KEY move to skill-frontmatter-parser.ts; skill-frontmatter.ts keeps the value. skill-repository.ts imports the parser from its new file. Gain R: the parser is found under its own name. skills holds 6 files.

## agents-md-repository.ts

| Today                                                       | New                                                                                                |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| FILE_NAMES = ['AGENTS.md', 'CLAUDE.md'], read in a for loop | AGENTS_MD and CLAUDE_MD; readFolder reads AGENTS.md, then CLAUDE.md only if the first did not read |

The precedence rule is in the existing comment: an AGENTS.md that reads at all suppresses the CLAUDE.md, blank or not. So readFolder must return fileOf's answer for AGENTS.md, null included, whenever its contents were not null. Writing `fileOf(...) ?? readClaude()` would read CLAUDE.md under a blank AGENTS.md, which is a behaviour change. Gain R: the order is stated by the code rather than by an array's order.

## VaultFiles

```typescript
// shared/vault-files.ts (new)
// cachedRead rather than read: these files are read for their content and
// never written back, which is the case the cache exists for.
export class VaultFiles {
  // Null for a missing file or a failed read.
  static async readCached(vault: Vault, path: string): Promise<string | null>
}
```

SkillRepository's and AgentsMdRepository's private readFile are deleted; each call becomes `VaultFiles.readCached(this.vault, path)`, and each comment about cachedRead moves to VaultFiles. Gain C: a change to how an instruction file is read is made once. shared gains vault-files.ts and an index.ts re-exporting VaultFiles, per D4.2; Outcome stays in shared/models, imported by path.

docs/developer/architecture/1-overview.md changes in the same commit: shared's Owns cell adds "and reading an instruction file through the vault's cache"; skills and agents depend on shared, in the table and as two diagram edges, and the shared node's Responsibility at line 49 matches the Owns cell; Entering A Package's shared bullet says shared's index exports VaultFiles and its models are imported by path.

## MarkdownViews

```typescript
// commands/markdown-views.ts (new), exported from commands/index.ts
// instanceof rather than a cast, so a deferred leaf reads as absent rather than
// throwing on the missing file.
export class MarkdownViews {
  static findShowing(workspace: Workspace, path: string): MarkdownView[]
}
```

opened-note-wait.ts's hasEditor becomes `MarkdownViews.findShowing(this.app.workspace, path).some((view) => Boolean(view.editor))`, keeping its comment about not loading a deferred leaf. engine/note-binding/note-opener.ts's hasEditor becomes `MarkdownViews.findShowing(this.app.workspace, path).length > 0`, keeping its own comment, in the same commit: sub-spec 2 is on main and left it for this one. Gain C: the deferred-leaf guard is written once. commands holds 7 root files.

## Tests

- settings-tab.test.tsx: the apiKey row's render callback, run against a local fake Setting whose addText hands over a fake text component, masks the input, shows the stored key and saves a change. Firing the allow-list editor's onChange saves the list and re-renders. The allow-list row is read as Obsidian's SettingDefinitionRender, which retires the RenderFn intersection and its `render` naming finding.
- AllowedEntries.test.tsx and CommandPicker.test.tsx run unchanged: they render the components, which still behave the same.
- agents-md-repository-fallback.test.ts runs unchanged. Its case at line 68, a blank AGENTS.md suppressing the CLAUDE.md, is the one that catches the `??` mistake above.
- markdown-views.test.ts, new, covers findShowing; opened-note-wait.test.ts and note-opener's tests run unchanged.
- shared/tests/vault-files.test.ts, new, covers readCached; the skills and agents tests run unchanged.
