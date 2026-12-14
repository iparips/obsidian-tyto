---
created: 2026-12-14
updated: 2026-12-14
---

# Decisions

## Requirements

### D5: Where do moderate and high start? [resolved 2026-12-14]

Fixed per category, from the tools' own limits where they have one, with three colour bands. Ilya accepted the recommendation.

Each category has a moderate and a high level. Shown as the colour, they make a box ochre or red, as fallow's viz does; laid over as the second category, sparse stripes or crosshatch. One pair per category serves both roles. The categories count different things, from commits to CRAP scores, so one pair of fixed numbers cannot serve them all.

Scenario: the second category is changes in the week, and only twelve files changed, each once or twice.

- Fixed per category: with changes moderate at 3 and high at 8, nothing is hatched. A quiet week looks quiet.
- From the data: moderate and high are the middle and top thirds of the files with a non-zero value, so four files get crosshatch even at two commits each.

| Option             | Cost                                                                |
| ------------------ | ------------------------------------------------------------------- |
| Fixed per category | A pair of numbers to pick and tune for each of seven categories     |
| From the data      | Always marks something, so a calm period looks as busy as a hot one |

Recommended fixed per category, which Ilya took, reusing a tool's own limit where it has one: fallow's three-commit hotspot floor for moderate changes, and CRAP 10 and 30, the viz's low and no coverage labels. ESLint has no such limit; the design picks its pair from the spread of warnings per file. The legend states each pair. The colour has three bands, grey, ochre and red, rather than a gradient, so a box reads the same way whichever role its category plays.

### D2: Show only the chosen ESLint rules, or all of them? [resolved 2026-12-14]

Neither as asked: one ESLint category counting all nine rules, to start with, with every warning listed by rule in the details panel. Ilya chose it on 2026-12-14; a category per rule can follow.

eslint.report.config.mjs has nine rules. Ilya chose five: max-params, naming-convention, max-lines-per-function, no-restricted-syntax and max-depth.

Scenario: a file breaks max-lines at 140 lines.

- Chosen only: the page does not mention it. It is still in reports/eslint/report.json.
- All: it shows under a File length category beside the chosen five.

| Option      | Cost                                                    |
| ----------- | ------------------------------------------------------- |
| Chosen only | Four rules visible only in the JSON                     |
| All         | Nine ESLint columns, four of them ones Ilya passed over |

Recommended the chosen five, not taken, with the category list kept in one place so adding a rule is a one-line change.

### D3: Which files are in scope? [resolved 2026-12-14]

Both: all of src less declaration files, with a toggle at the top of the page that excludes test files and starts on. Ilya chose it on 2026-12-14, after it had been taken by default as the coverage scope.

fallow analyses the whole repo, tests and scripts included. The coverage scope is src, less tests folders, src/testUtils and declaration files.

Scenario: a clone group spans two test files.

- Coverage scope: the page does not show it. Test files also stop crowding the tree, as they crowd fallow's treemap today.
- All of src: it shows, and every test file appears in the tree with no coverage.

| Option         | Cost                                                 |
| -------------- | ---------------------------------------------------- |
| Coverage scope | Duplication and unused code in tests go unseen       |
| All of src     | Tests fill the tree; every test file has no coverage |

Recommended the coverage scope, not taken: it matches the code city, so the two views count the same files.

### D1: Is the tree a treemap or a folder list? [resolved 2026-12-14]

Both: three panes, a tree on the left, a treemap in the middle and finding details on the right. Ilya chose it, with a map similar to fallow's.

fallow's viz draws the tree as a treemap: nested boxes sized by file size. The page could do the same, or show an indented folder list with a count column per category.

Scenario: Ilya wants the package with the most nesting warnings.

- Treemap: shade boxes by the chosen category and look for the darkest one. Small files with many findings are hard to see, and exact counts show only on hover or selection.
- Folder list: sort by the Nesting column, and the worst package is the top row with its count shown. There is no picture of size.

| Option      | Cost                                                                     |
| ----------- | ------------------------------------------------------------------------ |
| Treemap     | A layout algorithm and colour scale to build and maintain; counts hidden |
| Folder list | No spatial picture; the CodeCharta city already gives one                |

Blocked the design while open: the two share the data but little of the page.

Recommended the folder list, not taken: sorting and exact counts are what this page adds, and the city already draws the size picture.

### D4: How does the map show a second category over the first? [resolved 2026-12-14]

Hatching in two levels: sparse diagonal stripes for a moderate value of the second category, dense crosshatch for a high one, and no hatching below moderate. Ilya chose it over fade. Where moderate and high start is D5.

Ilya wants two dimensions at once, such as changes in a month with CRAP. Each box already has its size fixed by lines of code, so the second category needs another visual channel.

Scenario: colour shows ESLint findings and the second category is changes in the month. Ilya looks for files with many findings that also changed often.

- Fade: boxes that did not change in the month fade out, and the more changes, the more solid. Red solid boxes are the answer.
- Hatching: boxes with changes above a threshold get diagonal stripes. Red striped boxes are the answer, but stripes say only above or below.
- Two-colour grid: each box takes one of nine colours from a three-by-three legend. Precise, but every reading needs the legend.

| Option          | Cost                                                            |
| --------------- | --------------------------------------------------------------- |
| Fade            | Faded boxes are hard to read; their counts move to the tree     |
| Hatching        | One threshold, so it says changed a lot or not, nothing between |
| Two-colour grid | Hard to read without the legend open                            |

Recommended fade, not taken, with colour for the finding category and opacity for the changes one.

### Assumptions

- fallow keeps the JSON field names the page reads, listed in design/3-data.md, across upgrades past the pinned 3.57.0. One that renames them makes report-page throw, and it fails like any other step.

## Design

No open design decisions. The page's build, embedded data and the levels for ESLint, Hotspots and the other categories are chosen in the design, with the spread behind each in design/3-data.md.

### Assumptions

- Bun.build bundles page/main.mjs in memory into one iife, checked under bun 1.3.13. A bun upgrade that drops in-memory output breaks report-page, which then fails like any other step; writing to a temporary outdir would restore it.
- fallow hotspot scores in scope top out between 34 and 76 across the windows, as on 2026-12-14, so one pair of levels, 25 and 40, serves all five. If an upgrade rescales them, the levels in categories.mjs want retuning, and nothing else changes.
- A commit touching a file under an old path counts for no current file, since git log runs without --follow. A file renamed inside a window undercounts its changes. Following renames per file would mean a git call per file.
