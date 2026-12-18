---
created: 2026-12-18
updated: 2026-12-18
---

# Decisions: Updating The Dependencies

Both are open and non-blocking. The build takes each recommendation, holding the update back, so the rest ships either way.

## D1: Move to TypeScript 7 now, or wait for typescript-eslint? [open]

### Problem

typescript-eslint 8.76.0, the latest, declares a typescript peer range of >=4.8.4 <6.1.0. With TypeScript 7.1.2 installed, `bun run typecheck` passes but `bun run lint` fails while loading eslint.config.mjs, before it lints a file.

Scenario: a contributor runs `bun run verify` on TypeScript 7; the lint step dies with a stack trace from ESLint's config loader.

### Option 1: Stay On TypeScript 6.0.3

The branch ships TypeScript 6.0.3, the newest typescript-eslint supports. Verify passes.

Pros

- Lint keeps every type-aware rule.

Cons

- A second major update when typescript-eslint supports 7.

### Option 2: Move To TypeScript 7 And Lint Without Type Information

The lint config drops typescript-eslint's type-aware rules so it loads.

Pros

- The compiler is current.

Cons

- Loosens the lint, which the issue forbids.

### Recommendation

Option 1: the issue forbids loosening a rule, and typescript-eslint has no release supporting 7.

## D2: Move to ESLint 10 by moving four lint directives, or wait? [open]

### Problem

ESLint 10 reports a long arrow function at its arrow, not at the `const` it is assigned to. Four panel hooks in src/session/views/hooks/ carry an existing directive on the line above the const:

```typescript
// eslint-disable-next-line max-lines-per-function -- One subscription per engine channel
export const useEngineEvents = (
```

For useEngineEvents (Session), ESLint 10 reports "Arrow function has too many lines (52)" at line 34, the `): void => {` line, and calls the directive at line 29 unused. useParkedAnswers, useRecording and useRecordingLevel (Session) fail the same way. Separately, @microsoft/eslint-plugin-sdl 1.1.0, pulled in by eslint-plugin-obsidianmd 0.6.0, declares `eslint: ^9`, and eslint-plugin-react and eslint-plugin-import under it declare 9 at most.

Scenario: the four hooks are the only lint failures under ESLint 10.17.0; every other rule passes.

### Option 1: Wait For eslint-plugin-obsidianmd

ESLint stays on 9.39.5 until the Obsidian plugin's dependencies declare ESLint 10.

Pros

- No suppression moves, and no plugin runs outside its declared range.

Cons

- ESLint stays a major behind.

### Option 2: Move Each Directive Onto The Arrow's Line

Each directive moves inside its hook's parameter list, to the line above `): void => {`.

Pros

- ESLint 10 now, in four one-line moves.

Cons

- A directive inside a parameter list reads oddly, and the issue's rule on suppressions is close to the line.
- Three plugins run outside their declared ESLint range.

### Option 3: Split The Four Hooks Under 20 Lines

Each hook is split until it fits the limit, and its directive is deleted.

Pros

- Four fewer suppressions.

Cons

- A refactor of 37 to 67 line hooks, beyond what the issue allows a major update to force.

### Recommendation

Option 1: the plugin chain does not declare ESLint 10 yet, and the other options either move suppressions or refactor.
