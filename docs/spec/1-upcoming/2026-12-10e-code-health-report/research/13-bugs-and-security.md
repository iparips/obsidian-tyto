---
created: 2026-12-10
updated: 2026-12-10
---

# Bugs And Security

Security has good free local tools. Bugs per file are harder: Tyto's commit messages do not mark fixes, so the history says little about where bugs were.

## Bugs

Three signals could place bugs on the map. None is strong today.

1. Bug-fix history. Count the commits that fixed a bug, per file, in the churn window. Only 12 of Tyto's 759 commits mention "fix" in their subject, because the house style names the change rather than its kind. Either a commit trailer marking fixes from now on, or the model judge classifying past commits from their diffs, would supply the signal.
2. Static likely-defect rules. typescript-eslint's typed rules, such as no-floating-promises, already run in lint and fail verify, so the report would show none. eslint-plugin-sonarjs adds bug-pattern rules beyond them; which ones fire on Tyto was not checked.
3. Open issues. A GitHub issue labelled as a bug maps to files only where it names a path, which few do. Better as a list beside the map than as an overlay.

The bug-fix history is the one worth building on. It is the standard defect-hotspot measure, and it pairs with the complexity overlay: a complex file with many fixes is the first to refactor.

## Security

| Tool                         | Licence    | Version or last push | Finds                                                                                     |
| ---------------------------- | ---------- | -------------------- | ----------------------------------------------------------------------------------------- |
| fallow security              | MIT        | 3.56.0, 2026-12-09   | candidate sinks: innerHTML, eval, dynamic RegExp, fetch, Math.random as a token, and more |
| eslint-plugin-security       | Apache-2.0 | 4.2.1, 2026-10-30    | Node-focused patterns: unsafe regex, eval with an expression, non-literal require         |
| @microsoft/eslint-plugin-sdl | MIT        | 1.1.0, 2026-11-20    | browser patterns: innerHTML, document.write, insecure URLs, postMessage                   |
| eslint-plugin-no-unsanitized | MPL-2.0    | 4.1.5, 2026-02-19    | Mozilla's rule for unsanitised HTML assigned into the DOM                                 |
| gitleaks                     | MIT        | pushed 2026-12-09    | secrets committed anywhere in the git history                                             |
| osv-scanner                  | Apache-2.0 | pushed 2026-12-09    | known vulnerabilities in dependencies, from the open OSV database                         |

- fallow security is opt-in and reports candidates, not confirmed vulnerabilities. Each comes with a trace to verify, so it suits the model judge as a second pass.
- Three risks fit Tyto in particular: model output rendered into the DOM, network calls to the model provider, and an API key held in settings. The DOM rules and gitleaks cover the first and last; fallow's fetch and cleartext rules cover the second.
- Dependency advisories belong to package.json, not to a source file. They go in the report's header, not on the map.
- Whether osv-scanner reads bun.lock was not checked. bun audit is the fallback.
- Semgrep Community Edition, LGPL-2.1, is maintained and runs locally, but was not evaluated. Its registry rules are downloaded at run time.

## On the map

- A file with any security candidate gets the corner marker from [12-treemap-view.md](12-treemap-view.md), and the security overlay colours by count.
- A candidate the judge dismissed stays in the side panel, marked dismissed, so a later run does not raise it again silently.
- The bugs overlay colours by bug-fix commits in the window, once fixes are marked.

## Open questions

1. Mark fix commits from now on with a trailer, have the judge classify past commits, or both?
2. Which security rule sets join the report: fallow alone, or the ESLint plugins too?
3. Does a confirmed security finding fail the build, unlike the other overlays?
