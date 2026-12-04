---
created: 2026-12-04
updated: 2026-12-04
---

# Review Parity With Open Or Create File: Decisions

## Requirements

### Decisions

### D1: Preact directly, or through preact/compat? [resolved 2026-12-04]

Directly. The user asked for parity with the open-or-create-file plugin, which chose direct imports over aliasing react to preact/compat in the bundler, Vitest and imports.

| Option                       | Cost                                                                  |
| ---------------------------- | --------------------------------------------------------------------- |
| Import preact directly       | Every view's imports and types change; tests switch library           |
| Alias react to preact/compat | No view edits; a resolution trick in three places; hides event shapes |

### D2: How far do the dependency upgrades go? [resolved 2026-12-04]

Only what clears an advisory, in its own commit. The user: the rest of the majors wait.

The design measured what that means: Vitest 1 to 4, minimatch 10 to 11, and newer happy-dom and obsidian types. TypeScript 6 and ESLint 10 are not needed. The table is in [5-design-review-parity.md](5-design-review-parity.md).

| Option                            | Cost                                                    |
| --------------------------------- | ------------------------------------------------------- |
| Only what clears an advisory      | Some majors may still be needed; the rest stay behind   |
| Match the other plugin's versions | More churn in one change; Vitest 4 may break test setup |

### Assumptions

- The scan skips a folder named testUtils, as the other plugin's cbfd386 records. If it lints testUtils too, the rename clears nothing and the helpers need excluding another way.
- The views use no React API Preact lacks. The 2026-12-04 read found useState, useEffect, useRef, useReducer, Fragment, the ReactNode type and createRoot, all of which Preact has, ReactNode as ComponentChildren. A gap found during the build is a call-site change, not a reason to fall back to compat.
- The scan flags the literal createElement("script") call. If it also flags DOM patterns Preact uses, such as innerHTML assignment, the swap does not clear the finding and a rewrite on Obsidian's DOM API comes back into question.

## Design

### Decisions

### D3: How is every onChange site found and kept found? [resolved 2026-12-04]

An ESLint no-restricted-syntax rule on onChange of a lowercase JSX element, added before the swap and kept after it. It lists the three sites today and fails lint on a fourth. Tests that type and assert without blurring, one per site, are run red before the move to onInput.

| Option                 | Cost                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| Lint rule, kept        | One config entry; cannot see a spread onto a DOM element             |
| Grep at build time     | 33 hits to sort by hand, 30 of them props or doubles; guards nothing |
| Alias to preact/compat | Ruled out by D1                                                      |

### Assumptions

- tsc resolves preact/hooks and preact/jsx-runtime under moduleResolution node, which tsconfig.json uses. The other plugin runs bundler. If tsc cannot, the build switches to bundler, which changes resolution for every import and wants its own check that the suite and the bundle still agree.
- Vitest 4 drops tinypool, so it clears the two critical tinypool advisories. The other plugin's lockfile on Vitest 4.1.12 holds no tinypool and audits clean. If a later Vitest 4 brings it back, an override pins it.
- minimatch 11 matches the patterns path-pattern.ts builds as 10 did. The search tests cover the patterns Tyto builds; a failure there is a call-site change, and minimatch is the one upgrade users receive. Held, with one difference: a POSIX class now compiles and matches, where 10 threw and the pattern found nothing.
- Obsidian's contentEl is empty when SessionView.onOpen runs. Preact's first render into a container with children diffs against them rather than appending, so a non-empty contentEl would lose what it held.
