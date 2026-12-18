---
created: 2026-12-18
updated: 2026-12-18
---

# Updating The Dependencies

## Motivation

Fifteen packages in package.json are behind their latest release, and Bun is a minor release behind. The goal is every dependency on its latest release that works with the rest of the stack, with `bun run verify` passing at the end. Updating in small steps keeps each future update small. Nothing in the plugin's behaviour changes.

## In Scope

- List every package `bun outdated` reports behind in the pull request's description.
- Raise Bun to its latest stable release first, in its own commit: the `packageManager` pin in package.json, then bun.lock reinstalled with that Bun. Check no workflow or doc names the old version. The pull request says the bundle changes with the bundler.
- Apply every minor and patch update in one commit, with bun.lock refreshed by `bun install`.
- Apply each major update in its own commit, after reading its changelog or migration guide, and fix what it breaks.
- Where a package's latest major does not work with the rest of the stack, take its latest release that does, and hold back the rest.
- Run `bun run verify` after each commit, and commit its reformatting on its own.
- Keep `vitest` and `@vitest/coverage-v8` on one version, and `fallow` and `fallow-type-aware` on one exact version.
- Keep exact pins exact and caret ranges caret.
- Get no update past a failure with a suppression: no eslint-disable, fallow-ignore or v8 ignore comment, and no config that loosens a rule, a limit or the coverage gate.
- Fix the code where a new lint rule or fallow check flags it.
- Hold back a major update that needs more than a small, mechanical code change. Raise it as an open decision tagging Ilya, the issue's author, and ship the rest.
- The pull request's description carries a table of each package's old version, new version and update kind, and names each update held back and why.
- Ask for an eval run only where an update changes the turn loop, the system prompt or a tool's schema.

## Out Of Scope

- The obsidian package: its types must not pass what `minAppVersion` in manifest.json supports.
- `moment` and `tslib`: pinned to the versions Obsidian ships.
- `@types/node`: stays on major 20.
- The `eslint-plugin-n` override, unless its reason is gone. The pull request says so if it is.
- `tyto-code-health`: a git tag, bumped only where iparips/tyto-code-health-js has a newer tag.
- Feature or refactor work beyond what an update forces.

## References

### Task

- [Issue #18](https://github.com/iparips/obsidian-tyto/issues/18) - open first: the scope, the packages left alone and the rules.
- package.json - open when changing a range: the pins, the override and the `packageManager` field.
- docs/developer/1-building-and-installing.md - open when committing `bun run verify`'s reformatting: it says how.
- .github/workflows/ - open when checking the Bun pin: each workflow reads it through setup-bun's `bun-version-file`.
- manifest.json - open when judging the obsidian types: `minAppVersion`.
