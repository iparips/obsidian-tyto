---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions On The Package And Its Tools

## Decisions

### D8: How does Tyto depend on the package? [resolved 2026-12-15]

A Bun workspace at scripts/code-health-report, with bunfig.toml pinning the hoisted linker. Chosen by the design. Under scripts/, the package keeps the lint and fallow exemptions Tyto gives build tooling; elsewhere bun run lint fails on 31 obsidianmd warnings. fallow found the same dead code in a scratch repo with and without a declared workspace under its ignorePatterns.

Bun links a workspace package into node_modules as a symlink, so an edit to the package shows in Tyto at once. Bun 1.3 installs a workspace project isolated by default: a scratch workspace on 2026-12-15 got a node_modules/.bun store and nested dependencies, and the same with `linker = "hoisted"` got today's flat layout.

Scenario: a developer edits the page's toolbar and runs bun run report.

- Workspace, hoisted: the edit runs at once, and every other package sits where Tyto's configs and plugins expect it today.
- Workspace, default linker: the edit runs at once, but Tyto's whole node_modules is relaid as an isolated store, under ESLint plugins and Vitest that have never run that way.
- file: dependency: Bun copies the folder at install, a real directory rather than a link in a scratch test, so the edit runs only after bun install.

| Option                     | Cost                                                                    |
| -------------------------- | ----------------------------------------------------------------------- |
| Workspace, hoisted         | One more root file, bunfig.toml                                         |
| Workspace, default linker  | Every dependency moves; an untested layout under the whole toolchain    |
| file: dependency           | A reinstall after every edit to the package                             |

### D10: Is the page bundle committed, or generated? [resolved 2026-12-15]

Generated: dist/ is ignored by git, Tyto's report script builds it before every run, and prepack builds it before npm pack. Chosen by the design. The requirements line "verify fails when the built bundle is older than the page's source" becomes moot, since nothing runs the report against a bundle older than the source; it is replaced in 1-requirements.md.

Scenario: a developer changes the details pane and runs the report.

- Generated: the report script rebuilds dist/page.js first, so the page shows the change.
- Committed: the page shows the old bundle until the developer rebuilds, and verify fails until the rebuilt bundle is committed beside the change.

| Option     | Cost                                                                                    |
| ---------- | --------------------------------------------------------------------------------------- |
| Generated  | A Bun build before each Tyto run; a git consumer later needs a prepare script            |
| Committed  | A 40 KB generated file in every page diff, a verify check, and prettier and ESLint ignores |

A file's modification time cannot carry the check either way: git sets it to the checkout time.

### D11: How does the runner find each tool? [resolved 2026-12-15]

By resolving each tool's package.json with Node's resolver and spawning the bin it names: fallow and its companion from the package, ESLint and Vitest from the repo root. fallow steps get FALLOW_TYPE_AWARE_BIN set to the package's companion. Chosen by the design.

Today the runner spawns tool names, which bun run finds on PATH in node_modules/.bin. A repo running the bin directly has no such PATH, and the package's own fallow is not in the repo's node_modules/.bin under every installer.

Scenario: the scratch repo runs the packed package with npm, with no fallow of its own.

- Resolved bins: fallow comes from the package, ESLint from the repo, and type-aware analysis runs.
- Names on PATH: fallow resolves only if npm linked the package's dependency into the root .bin, and ESLint only when run through a package script.

| Option          | Cost                                                                           |
| --------------- | ------------------------------------------------------------------------------ |
| Resolved bins   | A resolver class; a tool's bin must be a Node script with a shebang             |
| Names on PATH   | Works only through a package script, and fallow's source depends on the installer |
