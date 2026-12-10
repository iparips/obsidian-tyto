---
created: 2026-12-10
updated: 2026-12-10
---

# The Docs

The overview gains one section and one sentence. CLAUDE.md's Package Layout gains one bullet, and loses a phrase the prerequisite left stale.

## The Overview's New Section

Goes in docs/developer/architecture/1-overview.md directly after Who May Construct, as its own h2:

```markdown
## Entering A Package

Code outside a package imports from the package's index.ts, which holds re-exports only and lists what other packages use. Within a package, imports stay direct, and nothing imports its own package's index.

- A models folder has no index. Code anywhere imports a model by its file path.
- A views folder that main.ts or wiring reads has an index of its own, and the package index does not re-export it. Importing the package then never loads Preact.
- shared holds only models, so it has no index. testUtils has none either: tests import it by path, and its own imports are not checked.
- A subfolder that other packages reach has an index too. The package index re-exports it, naming every name, so the package's index alone shows what the package offers.

The no-restricted-imports block in eslint.config.mjs enforces this by reading the import's path, as Who May Construct is checked by reading a file's.

To expose a class, add it to its folder's index and to each index above it. tsc fails on a name an index lists that its folder does not export.
```

## The Overview's Size Section

Per D7's recommendation, exempt. If D7 is answered counted, skip this edit. The first paragraph of Size gains a sentence, so it reads:

```markdown
The limit is 10 files per folder, counting the package root as a folder of its own. Tests count against their own folder and are exempt. An index.ts is exempt too: it lists the folder rather than adding to it.
```

The paragraph is hard-wrapped at 80 columns in the file today. The edit keeps that wrapping, since rewrapping the paragraph is not this change.

## CLAUDE.md's Package Layout

Two edits to the section.

The first paragraph says the overview owns "the two open cycles". Both are closed, and the overview now says so. The phrase goes, so the sentence reads:

```markdown
[docs/developer/architecture/1-overview.md](docs/developer/architecture/1-overview.md) owns it:
what each package holds and which way dependencies run.
```

"Two rules from it" becomes "Three rules from it", and a third bullet follows the Preact one:

```markdown
- Code outside a package imports from its index.ts, a model by its file path, and a
  views folder through views/index.ts. Lint fails any other path into a package.
```

The section is hard-wrapped like the rest of CLAUDE.md, so the new lines are too.

## Other Docs

No architecture doc names src/recorder/index.ts or src/model/prompt/index.ts. A grep of docs/developer, CLAUDE.md, CONTRIBUTING.md and README.md on 2026-12-10 found neither path, so D5's moves change no doc.
