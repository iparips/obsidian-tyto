---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions On The Boundary: Code Health Report Library

Where the library lives, what it runs, and what it runs on.

## Decisions

### D1: Carve the library out inside Tyto first, or move it to its own repo now? [resolved 2026-12-15]

A self-contained package inside Tyto first. The user.

The report code changed in 16 commits over the last three days, and 2026-12-14b-fixing-report-findings is still working on it. Once it lives in another repo, every change to the page is a release there and a version bump here.

Scenario: the next panel tweak lands while the library is extracted.

- In place: the tweak is one commit in Tyto, inside a folder that imports nothing from Tyto and reads everything from config.
- Own repo: the tweak is a commit and tag in the library, then a dependency bump and check in Tyto.

| Option                                    | Cost                                                                                    |
| ----------------------------------------- | --------------------------------------------------------------------------------------- |
| Self-contained package inside Tyto first  | A second repo cannot use it until the move; the move is then a copy, not a redesign     |
| Own repo now, git dependency pinned a tag | Two-repo changes while the page still moves weekly; no second consumer is waiting on it |

Recommend in place first: the boundary is the hard part, and it can be proved in one repo. Move it when a second repo wants it or the churn settles.

### D2: Does the library run the tools, or only read what they wrote? [resolved 2026-12-15]

Runner and reader, one command. fallow is the library's own dependency, pinned, since the library parses its JSON and the repo only supplies .fallowrc.jsonc. ESLint and Vitest are peer dependencies run from the repo's own install, since they load the repo's configs and plugins. The user.

The page reads each tool's JSON only when that tool's step ran, so the reader needs every step's outcome. Today the runner hands it a map of outcomes keyed by step names such as fallow-hotspots-week.

Scenario: a repo already runs fallow in CI and wants only the page.

- Runner and reader: the repo runs the library's command, which runs fallow again. One public surface, the config file and the output folder.
- Reader only: the repo runs the tools itself and passes the library each output's path and outcome. The step names and file layout become a public contract.

| Option                               | Cost                                                                   |
| ------------------------------------ | ---------------------------------------------------------------------- |
| Runner and reader, one command       | A repo cannot reuse tool runs it already has                           |
| Reader only                          | Every repo rebuilds the runner: windows, timeouts, outcomes, exit code |
| Both: a command, plus the reader API | Two public surfaces to version; the outcomes contract freezes          |

Recommend runner and reader, one command. Expose the reader when a repo asks for it.

### D3: Bun only, or Node too? [resolved 2026-12-15]

Bun and Node both: the page script is bundled once when the library is built. The user.

The page's script is bundled by Bun.build each time the report runs, so the report runs only under Bun.

Scenario: a Node repo with no Bun installed runs the command.

- Bun only: it fails at the page step, with the tools' output written but no page.
- Node too: the script is bundled once when the library is built, and the report runs under either.

| Option                        | Cost                                                                   |
| ----------------------------- | ---------------------------------------------------------------------- |
| Bun only                      | Rules out Node repos; the README says so                               |
| Prebuilt bundle, Bun and Node | A build step in the library, and a check that the bundle is up to date |

Recommend the prebuilt bundle. It also takes a bundler out of every report run.
