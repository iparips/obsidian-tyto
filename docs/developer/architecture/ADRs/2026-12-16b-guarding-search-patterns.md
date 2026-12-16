# ADR 2: Guarding Search Patterns Against a Frozen Obsidian

grep_notes and the tag search run a regular expression the model writes. This record chooses how to stop one from freezing Obsidian. Issue #12 raised it, and pull request #16 built a first answer on re2js.

## Problem Statement

NoteGrep (search) and TagReader (search) compile the model's pattern into a JavaScript RegExp and run it over every admitted note. Some patterns make a match take seconds or minutes, and a match cannot be interrupted, so Obsidian's UI freezes until it ends. On a phone the OS may kill the app first.

### Why JavaScript's RegExp Freezes

RegExp is a backtracking engine. At each repeat it makes a choice, such as how many characters `.*` takes, and carries on. When the rest of the pattern fails, it goes back to the last choice, tries the next option, and runs the rest again. A match fails only once every combination of choices has failed.

That is fast when a pattern has few ways to match the same text, and slow when it has many:

- `.*.*.*z` on a line of 1,000 `a`s. Each `.*` can take any share of the line, so there are about 1,000 x 1,000 x 1,000 ways to split it among the three, and with no `z` the engine tries them all.
- `(\w+\s?)+$` on `wordy word wordy word ... !`. The inner `\w+` and the outer `+` can split a word like `wordy` as `wordy`, `word` + `y`, `wor` + `dy` and so on, and every split of every word is tried before the `!` fails the match. Each added character doubles the work.

| Pattern             | Text                      | Time      |
| ------------------- | ------------------------- | --------- |
| `meeting.*john`     | 2,000-character line      | 0 ms      |
| `(\w+\s?)+$`        | 40 characters ending in ! | 7,037 ms  |
| `.*\s.*\s.*dentist` | 2,000-character line      | 20,326 ms |
| `.*.*.*z`           | 1,000 characters          | 40,889 ms |

The times are from Node, which runs the same engine as Obsidian. None of the slow ones uses a lookahead or a backreference. The cost comes from how the repeats are arranged: a repeat inside a repeat, or several unbounded repeats in a row that can take the same characters. `meeting.*john` stays fast on a line full of `meeting`s because its single `.*` has only as many choices as there are characters after each `meeting`, so the line costs thousands of steps, not billions. `.*\s.*\s.*dentist` is a pattern a model plausibly writes when asked for a word.

### How re2js Avoids It

re2js is a port of RE2, which never goes back. It turns the pattern into a set of states and reads the text once, from left to right. After each character it holds every state the pattern could be in at that point, so all the ways of matching advance together rather than one after another. `.*.*.*z` holds at most a handful of states at a time, so the 1,000 `a`s cost 1,000 steps rather than a billion.

The time is therefore the text's length times the number of states, and no pattern can make it explode. Two costs follow:

- The state count grows with the pattern's size. A counted repeat such as `.{0,100}` becomes a hundred copies of `.`, so it multiplies the work per character.
- Keeping every state in step rules out features that need memory of an earlier choice: backreferences and lookarounds.

## Option Selection Criteria

1. No pattern freezes Obsidian for more than a moment, on desktop or mobile.
2. A plain-word search stays as fast as it is with RegExp.
3. Patterns that run fast are rarely refused, and a refusal tells the model what to send instead.
4. No large dependency: the bundle stays small and nothing new has to load on mobile.
5. Little code, and a rule simple enough to state in the tool's description.

## Options

### 1. re2js, as in PR #16

PR #16 replaced RegExp with re2js in both readers. re2js is a JavaScript port of RE2J, the Java port of RE2.

- Pro: no pattern backtracks, so nothing compiles that can hang.
- Con: matching is also linear in the pattern's size, and a counted repeat copies its body. Over 1,000 notes of 2 KB, `.{0,100}dentist` takes 3.1 s against 0.3 s with RegExp, and `(\w+\s?){1000}$` takes minutes.
- Con: a plain word takes 0.1 s against 0.001 s with RegExp, about 100 times slower.
- Con: a 930 KB dependency, and no lookarounds or backreferences.

### 2. re2js With a Size Cap and a Description Steer

The recommendation of PR #16's build review. Refuse a pattern whose compiled size, RE2JS.programSize (re2js), passes a cap of about 500, and tell the model in grep_notes's description to prefer `.*` or plain words over counted repeats.

- Pro: the cap stops the minutes-long shapes.
- Con: size is a loose proxy for time. `(meeting|call).{0,40}(dentist|doctor)` sizes at 123 and runs fast, while patterns under the cap still take seconds.
- Con: the steer works only when the model follows it, and every con of option 1 stays.

### 3. re2js With a Literal Prefilter and a Time Budget

```mermaid
flowchart LR
    Pattern["Pattern [Search]"] --> Prefilter["Literal Prefilter [Search, new]<br/>Responsibility: skips notes without a word the pattern needs"]
    Prefilter --> Batches["Batched Scan [Search, new]<br/>Responsibility: yields to the UI between batches, stops at 3 s"]
    Batches --> Re2js["re2js [Search]"]
```

Arrows: data flow (direction data moves).

Skip any note that lacks a word the pattern must contain, scan the rest in batches that yield to the UI, and stop at a 3 s budget with the hits so far.

- Pro: the UI never freezes, whatever the pattern, and no fast pattern is refused.
- Con: the most code of any option, and pulling a required word out of a pattern needs re2js's parse tree.
- Con: plain words stay slower than with RegExp unless they skip re2js, and the dependency stays.

### 4. JavaScript RegExp With a Shape Check

```mermaid
flowchart LR
    Pattern["Pattern [Search]"] --> Check["Shape Check [Search, new]<br/>Responsibility: refuses a quantified group, or repeats whose choices multiply past 50"]
    Check -->|passes| Native["RegExp [JavaScript]"]
    Check -->|refused| Model["Refusal To The Model [Search]"]
```

Arrows: data flow (direction data moves).

Keep RegExp, and refuse before compiling any pattern that has either:

1. A quantified group, such as `(\w+\s?)+` or `(?:ab){2}`.
2. Repeats whose choices multiply past a cap of 50. A repeat's choices are its range, max - min + 1, so `?` counts 2, `{0,20}` counts 21 and a fixed count such as `{4}` counts 1. An unbounded repeat (`*`, `+`, `{n,}`) counts 50, the cap itself. The product runs across the whole pattern, alternation branches and lookarounds included.

The product counts the ways the engine can split a stretch of text among the repeats, which is what makes `.*.*.*z` slow. `.*` alone passes, and `.*` beside any other repeat with a choice is refused. A fixed count gives the engine no choice, so a date such as `\d{4}-\d{2}-\d{2}` counts 1. Timed in Node over a personal vault of 1,449 notes and 3.3 MB, with each pattern ending in a word no note holds:

| Pattern                | Product | Cap of 50 | Time     |
| ---------------------- | ------- | --------- | -------- |
| `zqxjvk`               | 1       | passes    | 0 ms     |
| `.{0,20}zqxjvk`        | 21      | passes    | 144 ms   |
| `.{0,20}\d{1,2}zqxjvk` | 42      | passes    | 141 ms   |
| `.*zqxjvk`             | 50      | passes    | 326 ms   |
| `.{0,20}.{0,20}zqxjvk` | 441     | refused   | 2,676 ms |

Multiplying across alternation branches refuses a little more than the engine needs, but it is safe and keeps the code short. Lookarounds and backreferences pass. A refusal fails as an invalid pattern does, naming the rule it broke.

- Pro: the slowest pattern that passed took a third of a second on that vault, and plain words are untouched.
- Pro: no dependency, about a page of code, and a rule the description can state in one sentence.
- Con: the product overstates patterns whose pieces cannot take the same characters. `.{0,20}\s.{0,20}\s.{0,20}dentist` ran in 16 ms but is refused, as is `meeting.*john.*friday`. The model retries with a simpler one.
- Con: one unbounded repeat still costs time in proportion to the line length squared, so a single line of tens of thousands of characters can take seconds.
- Con: time also grows with the vault's size, so a pattern at the cap takes about a second on a 10 MB vault.

### 5. RE2 or Rust regex in WebAssembly

Compile RE2 (C++) or Rust's regex crate to WebAssembly and match with it. Both build a DFA as they go, and Rust's skips ahead to required words with a fast substring search.

- Pro: linear and fast, the full answer to the problem.
- Con: a WebAssembly build in the plugin, its loading on desktop and mobile, and a larger download. The npm re2-wasm package may assume Node.

## Preferred Option

Option 4, JavaScript RegExp with a shape check. It is the only option that meets criteria 1, 2, 4 and 5 together. It misses criterion 3 in a way the model recovers from with one retry. It bends criterion 1 only on a very long line or a very large vault. Options 1 to 3 pay for re2js's slowness on every search, and option 5 is worth its build only if search speed becomes a feature in its own right. Follow-up: if refusals prove frequent and the model's retries fail, route a refused shape to re2js rather than refuse it. That keeps re2js as a dependency and lets one pattern match differently by engine, so it waits on evidence from the eval runs and real use.

## References

- Issue #12, Model-written search patterns can freeze Obsidian
- Pull request #16 and its decision D5, in docs/spec/2-active/2026-12-16-stopping-a-runaway-search on the PR's branch
- re2js, https://www.npmjs.com/package/re2js
- RE2 syntax and design, https://github.com/google/re2/wiki
- Rust regex crate, https://docs.rs/regex
