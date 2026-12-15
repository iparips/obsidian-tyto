---
created: 2026-12-15
updated: 2026-12-15
---

# Design Decisions

D7 to D9, settled by the design on the user's brief, None is open, and no assumption remains.

## D7: What form does the report setting take, and where does it live? [resolved 2026-12-15]

A default-exported configuration object in report.config.mjs at the repo root, holding testFiles. Chosen by the design, on the user's brief that it settle this.

The report needs a project-supplied list of test globs, per D1. Once the report is a library, a second repo supplies the same thing.

Scenario: a second repo installs the report library and keeps its tests in spec folders.

- report.config.mjs: the repo writes `export default { testFiles: ['src/**/spec/**'] }` beside its vite and ESLint configs, and the library reads it from the root it runs in.
- A package.json key: the repo adds a "report" key, which holds only JSON, so it cannot import a shared glob module as Tyto does.
- A command-line flag: every invocation, and every CI job, repeats the globs.

| Option                  | Cost                                                       |
| ----------------------- | ---------------------------------------------------------- |
| report.config.mjs       | One more root file                                         |
| package.json key        | No imports, so Tyto's globs would be written twice         |
| Command-line flag       | The globs live in every script that runs the report        |

Today scripts/report.mjs imports the file directly; finding it from the working directory is the library's work.

## D8: What is worst, for a file's findings, and what colour is one finding? [resolved 2026-12-15]

Group by the tool's group, colour each group by the band it alone sets, and order groups by that band, then severity, size, how far past the limit and name. Chosen by the design, on the user's brief.

ESLint, duplication and unused code band on how many findings a file has, 2 ESLint warnings for ochre. One finding alone never reaches ESLint's ochre, and ESLint gives no severity.

Scenario: a red file holds 4 function-length warnings, 1 file-length warning at 150 of 120 lines, and 1 naming warning.

- By group: function length reads first, ochre, since 4 alone pass 2. File length and naming follow, grey, file length first for being further past its limit.
- By one finding's own band: every ESLint warning reads grey, so nothing in the list explains the red but the count in the heading.
- By how far past the limit alone: file length leads at 1.25; the 4 function-length warnings scatter by their ratios, and naming, with no limit, sinks.

| Option                      | Cost                                                                 |
| --------------------------- | -------------------------------------------------------------------- |
| Group band, then ratio      | A far-over lone warning can sit below a group of slight ones         |
| One finding's own band      | ESLint warnings never tinted; clones and unused always ochre         |
| Ratio alone                 | The list's colours no longer run red, ochre, grey from the top       |

Ordering by band keeps the colours monotone down the list, so it reads like the map. Security's group is its severity, so the tool's severity still leads there.

## D9: What colour is a folder's category heading? [resolved 2026-12-15]

The worst band among the files listed beneath it. Chosen by the design.

D3 gives the category heading the selected node's band, but a folder's cell has no band: the map frames folders and colours files.

Scenario: the user selects src/session, holding one red file and three ochre.

- Worst file band: the heading reads red, matching the first entry beneath it.
- No band for a folder: the heading stays plain, though red cells sit inside the frame.

| Option            | Cost                                                     |
| ----------------- | -------------------------------------------------------- |
| Worst file band   | The heading's colour is not a cell the map draws         |
| Plain for folders | Only a selected file ever tints the category heading     |

## Assumptions

One, checked on 2026-12-15 and holding: vite.config.mts lints clean importing a .mjs. A stdin lint of the edited config under eslint.config.mjs exited 0.
