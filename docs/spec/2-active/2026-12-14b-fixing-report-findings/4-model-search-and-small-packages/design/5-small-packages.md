---
created: 2026-12-14
updated: 2026-12-14
---

# Settings, Skills, Agents, Commands, Recorder And Shared

Eleven files across six small packages. Paths are under src.

## Findings And Their Fixes

| File                                                                            | Finding                                                      | Fix                                    | Gain     |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------- | -------- |
| settings/views/obsidian/settings-tab.tsx                                        | apiKey render and saveAllowList untested                     | Tests                                  | T        |
| settings/views/obsidian/settings-tab.tsx                                        | no-param-reassign, line 47                                   | Suppress                               | S (D4.7) |
| settings/views/obsidian/settings-tab.tsx                                        | BuildSettingsPanelFn unused export                           | Drop the export                        | M        |
| settings/views/AllowedEntries.tsx                                               | component, 27 lines                                          | Extract useEntriesDraft                | R        |
| settings/views/CommandPicker.tsx                                                | component, 31 lines                                          | Extract CommandMatches                 | R        |
| settings/views: AllowedEntries, CommandPicker, AllowListEditor, CommandMatchRow | Props unused exports                                         | Drop the exports                       | M        |
| skills/skill-frontmatter.ts                                                     | two classes; SkillFrontmatter unused export                  | SkillFrontmatterParser to its own file | R        |
| skills/skill-repository.ts, agents/agents-md-repository.ts                      | readFile clone                                               | Suppress with fallow-ignore            | S (D4.2) |
| agents/agents-md-repository.ts                                                  | loop, line 46; max-depth, line 48                            | Two reads in precedence order          | R        |
| commands/opened-note-wait.ts                                                    | clone with engine's note-opener.ts                           | MarkdownViews.findShowing              | C        |
| commands/opened-note-wait.ts                                                    | run, resolve                                                 | runFn, resolveFn                       | M        |
| recorder/recorder.ts                                                            | resolve, line 23                                             | resolveFn                              | M        |
| shared/models/outcome.ts                                                        | four classes                                                 | Suppress                               | S (D4.3) |
| shared/models/outcome.ts                                                        | Success unused export; wasCancelled on Failure and Cancelled | Drop the export; members per D5        | M, D5    |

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

Gain R: the picker reads as a query and its matches. settings/views holds 7 files after.

## skill-frontmatter.ts

SkillFrontmatterParser, BLOCK and KEY move to skill-frontmatter-parser.ts; skill-frontmatter.ts keeps the value. skill-repository.ts imports the parser from its new file. Gain R: the parser is found under its own name. skills holds 6 files.

## agents-md-repository.ts

| Today                                                       | New                                                                                                |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| FILE_NAMES = ['AGENTS.md', 'CLAUDE.md'], read in a for loop | AGENTS_MD and CLAUDE_MD; readFolder reads AGENTS.md, then CLAUDE.md only if the first did not read |

The precedence rule is in the existing comment: an AGENTS.md that reads at all suppresses the CLAUDE.md, blank or not. So readFolder must return fileOf's answer for AGENTS.md, null included, whenever its contents were not null. Writing `fileOf(...) ?? readClaude()` would read CLAUDE.md under a blank AGENTS.md, which is a behaviour change. Gain R: the order is stated by the code rather than by an array's order.

## MarkdownViews

```typescript
// commands/markdown-views.ts (new), exported from commands/index.ts
// instanceof rather than a cast, so a deferred leaf reads as absent rather than
// throwing on the missing file.
export class MarkdownViews {
  static findShowing(workspace: Workspace, path: string): MarkdownView[]
}
```

opened-note-wait.ts's hasEditor becomes `MarkdownViews.findShowing(this.app.workspace, path).some((view) => Boolean(view.editor))`, keeping its comment about not loading a deferred leaf. note-opener.ts's hasEditor becomes `.length > 0`, in sub-spec 2, per [6-handoffs.md](6-handoffs.md). Gain C: the deferred-leaf guard is written once. commands holds 7 root files.

## Tests

- settings-tab.test.tsx: the apiKey row's render callback, run against a local fake Setting whose addText hands over a fake text component, masks the input, shows the stored key and saves a change. Firing the allow-list editor's onChange saves the list and re-renders. The allow-list row is read as Obsidian's SettingDefinitionRender, which retires the RenderFn intersection and its `render` naming finding.
- AllowedEntries.test.tsx and CommandPicker.test.tsx run unchanged: they render the components, which still behave the same.
- agents-md-repository-fallback.test.ts runs unchanged. Its case at line 68, a blank AGENTS.md suppressing the CLAUDE.md, is the one that catches the `??` mistake above.
- markdown-views.test.ts, new, covers findShowing; opened-note-wait.test.ts runs unchanged.
