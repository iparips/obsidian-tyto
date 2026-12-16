---
created: 2026-12-10
updated: 2026-12-10
---

# Code City

CodeCharta, by MaibornWolff, is the code city to use. It is free, BSD-3-Clause, maintained (2.4.0 on 2026-11-10), and runs locally.

## How it works

- Each file is a building and each folder a district. The user picks the metric for a building's area, height and colour, so one view can show size as area, complexity as height and coverage as colour.
- The analysis side is ccsh, installed with npm i -g codecharta-analysis. It needs Java 22 or newer and Node 22.19 or newer.
- Each ccsh command writes a .cc.json map, gzipped by default. ccsh merge joins maps by file path into one.
- The Web Studio opens a map in the browser at codecharta.com or as a desktop app. A map opened in the browser studio is read client-side; whether anything leaves the machine was not checked.

## The commands Tyto would use

| Command                           | Gives                                                                     |
| --------------------------------- | ------------------------------------------------------------------------- |
| ccsh unifiedparser src            | complexity, logic complexity, loc, rloc, functions, per-function stats    |
| ccsh coverageimport --format=lcov | line, branch and statement coverage per file                              |
| ccsh gitlogparser log-scan        | commits, weeks with commits and authors per file, from a windowed git log |
| ccsh csvimport                    | any extra per-file column, such as a rule-break flag or folder file count |
| ccsh merge                        | one map from the four above                                               |

## Unified parser on TypeScript

- It reads .ts, .cts, .mts and .tsx with no other tool installed.
- Per-function metrics are parameters, complexity and rloc. Each reaches the map as max, min, mean and median for the file.
- Its smells use fixed limits: long method is a function over 10 rloc, long parameter list over 4 parameters. Neither matches the code-generation skill's 20-line limit, so these are a rough signal only.

## Churn from git

- log-scan reads a log made by git log --numstat --raw --topo-order --reverse -m, plus a list of the repo's files. Adding --since to that git log gives the window.
- repo-scan reads the whole history and adds author ownership and temporal coupling: files that change together in 35% or more of commits.
- Author names are invented unless --with-author-names is passed. Tyto has one author, so this matters little.

## The quality gate

ccsh gate is experimental. It runs the parsers, merges the maps and checks them against metric rules in a .codecharta.yml, then exits with a code mapped to the worst finding. ccsh gate --init writes a config with every rule commented out. It is a candidate for the rule flags, but its config format may change between releases.

## Gaps

- The CodeCharta docs site's overview page redirected to a 404 on 2026-12-10. The claims here rest on the README files in the repo.
- FTA's JSON has no importer. A converter to CSV would bring it in, but unifiedparser makes that unnecessary.
