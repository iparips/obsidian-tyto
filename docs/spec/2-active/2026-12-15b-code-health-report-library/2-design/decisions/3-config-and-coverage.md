---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions On Config And Coverage

## Decisions

### D9: How does the coverage JSON land in the output folder? [resolved 2026-12-15]

The runner passes only the folder, `--coverage.reportsDirectory=<outDir>/coverage`. The repo's Vitest config keeps its reporters and must list json; the coverage step fails when coverage-final.json is missing. Chosen by the design. The requirements said the library passes both the folder and the json reporter while keeping the repo's reporters, which Vitest cannot do; 1-requirements.md now says this.

Vitest replaces a config's reporter list with any given on the command line. A scratch project on 2026-12-15 configured lcov, html and text-summary: `--coverage.reporter=json` wrote coverage-final.json alone, and `--coverage.reportsDirectory` alone kept all three.

Scenario: Tyto runs the report after the move.

- Folder only: reports/coverage holds coverage-final.json, lcov.info and the HTML report, as today, and the page's coverage links work.
- Folder and json reporter: reports/coverage holds coverage-final.json alone, and every coverage link on the page is dead.

| Option                    | Cost                                                                        |
| ------------------------- | --------------------------------------------------------------------------- |
| Folder only               | Each repo lists json, and html for the links; the README says so            |
| Folder, json and html     | Every repo's lcov and text summary are lost, Tyto's included                |
| Read the repo's reporters | Loading Vitest's config API from the repo's install, under both runtimes    |

### D12: What does a wrong report.config.mjs do? [resolved 2026-12-15]

Every problem is printed, and the run exits 1 before deleting the output folder or starting a step. A missing file means every default. Chosen by the design.

The run deletes outDir first. An unchecked config could point it at source, and a mistyped key would be silently ignored.

Scenario: a repo writes `outDir: 'src'` and `steps: { fallow-dupe: false }`.

- Checked first: both lines print, nothing is deleted, and the exit is 1.
- Checked as read: src is deleted before the typo surfaces, if it ever does.

| Option         | Cost                                                     |
| -------------- | -------------------------------------------------------- |
| Checked first  | A validation class, and a test per kind of problem       |
| Checked as read | Lost source on a typo; an ignored key never noticed      |

### D13: How many source roots? [resolved 2026-12-15]

One, sourceRoot, heading the tree. Chosen by the design. The requirements said "source roots"; 1-requirements.md now says root.

The page's tree, map, toolbar and address each start from a single folder.

Scenario: a repo keeps code in lib and tools.

- One root: it reports lib; tools waits for a second repo that needs it.
- Several roots: the tree gains a synthetic top node, and every page file that names the root changes.

| Option       | Cost                                                     |
| ------------ | -------------------------------------------------------- |
| One root     | A repo with two source folders reports one               |
| Several      | A page feature, which the requirements leave out of scope |

## Assumptions

- Node is on the PATH wherever the report runs, including a Bun-only shell, since fallow's launcher and the repo's ESLint and Vitest bins start with a node shebang, and Bun runs the bin without --bun. A machine without it fails each tool step with the shell's not-found message in its log. Tyto's CI and its developers have Node today, as the tools already run under it.
