---
created: 2026-12-13
updated: 2026-12-13
---

# Test Coverage

No unit test reaches scripts/report.mjs, as design/6-build.md planned. Every branch below except an old Java was exercised by a run of the real tools during the build, so coverage rests on those runs rather than on the suite.

Legend: [y] covered by a unit test, [i] exercised by a recorded run of the real tools, [n] not exercised.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Report["report.mjs [Tyto Scripts, new]<br/>Responsibility: runs each tool in turn and reports what ran"]
    Vitest["Vitest Coverage [coverage-v8]<br/>Responsibility: writes coverage under reports/coverage"]
    Fallow["fallow CLI [fallow]<br/>Responsibility: health, hotspots, dupes, dead code, security, viz"]
    Eslint["eslint.report.config.mjs [Tyto Scripts, new]<br/>Responsibility: flags the skill's limits at warn"]
    Ccsh["ccsh [CodeCharta]<br/>Responsibility: parses, imports, merges the city maps"]

    Report --> Vitest
    Report --> Fallow
    Report --> Eslint
    Report --> Ccsh
```

Arrows: uses-relationship (client to supplier).

## report.mjs

### dateAgo

```text
dateAgo(months, days)
  [i] step back the months from the first of the month
  [i] clamp the day to the target month's last day
  [i] a negative day rolls into the month before
```

- A scratch run with the clock set to 31 March, 5 January and 29 February 2024 gave the expected dates for all four windows.

Gaps: the scratch check is not kept as a test.

### findCityBlocker

```text
findCityBlocker()
  [i] java exits non-zero -> Java 22 or newer not found
  [n] java reports a major below 22 -> Java 22 or newer not found
  [i] ccsh missing -> ccsh not installed, with the install command
  [i] both present -> no blocker
```

- No-Java run, through a stub that exits 1 as macOS does: city skipped, exit 0.
- ccsh-off-path run: 23 city steps skipped, exit 0.

Gaps: the version parse on an old Java is unexercised. It is the one piece of tool-output parsing the design's test rule names.

### runStep and classify

```text
runStep(step)
  [i] city step with a blocker -> skipped, not fatal
  [i] an input did not run -> skipped, fatal as the input was
  [i] otherwise run and classify
classify(step, exit)
  [i] exit 0 -> ran
  [i] exit 1 from fallow or ESLint -> ran with findings
  [i] exit 2 -> failed
  [i] spawn error -> failed, with the error message
```

- Broken report config: eslint failed with exit 2, coverage and fallow written, exit 1.
- Run without node_modules/.bin on the path: every local tool failed with "Executable not found".
- Every full run: fallow health and dead-code ran with findings at exit 1.

Gaps: none beyond the lack of a kept test.

### runProcess

```text
runProcess(step)
  [i] stdout to the log, or to the step's file
  [i] exit -> code
  [i] timeout -> process group killed, stopped after N seconds
  [i] SIGINT while a step runs -> its group killed, exit 130
```

- Scratch run with a 6-second timeout and unaligned roots: city-map hung, was killed, and no Java process was left.
- SIGINT sent during coverage: exit 130 and no vitest process left.

Gaps: none beyond the lack of a kept test.
