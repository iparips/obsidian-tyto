---
created: 2026-12-16
updated: 2026-12-16
---

# Test Coverage: Stopping A Search Pattern That Would Freeze Obsidian

Every new branch is covered but the rethrow of an error that is not RE2's, which the design chose to leave untested. Two timing tests skip a result the plan named.

Markers: [y] covered directly, [n] not covered, [i] indirect or incidental.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Tools["SearchToolsService [Engine]<br/>Responsibility: turns a failed grep into a refusal"]
    Grep["NoteGrep [Search]<br/>Changed: find, searched, scan"]
    Tags["TagReader [Search]<br/>Changed: findTagsMatching, isTagMatchedBy"]
    Pattern["SearchPattern [Search, new]<br/>New: compile"]
    Re2["RE2JS [re2js]<br/>Responsibility: compiles and matches in linear time"]

    Tools --> Grep
    Tools --> Tags
    Grep --> Pattern
    Tags --> Pattern
    Pattern --> Re2
    Grep --> Re2
    Tags --> Re2
```

Arrows: uses-relationship (client to supplier).

## SearchPattern (Search, new)

### compile

```text
compile(pattern)
  [y] new RegExp(pattern, 'i') throws -> failure "<pattern> is not a valid regular expression"
  [y] RE2JS.compile(RE2JS.translateRegExp(native)) succeeds -> success
  [y]   case-insensitive, \s matches a no-break space, . does not cross \r
  catch error
    [n] not an RE2JSSyntaxException -> rethrow
    [y] RE2JSSyntaxException from translateRegExp (named backreference) -> failure, unsupported text
    [y] RE2JSSyntaxException from compile (backreference, lookahead, repeat over 1000) -> failure, unsupported text
```

- search-pattern.test.ts: matches a plain word whatever its case; matches a no-break space with \s; does not match a carriage return with .; refuses with the text naming it invalid; refuses a backreference, giving the reason and the shapes; refuses a lookahead; refuses a named backreference; refuses a repeat count over 1000

Gaps:

- The rethrow is untested, as 4-unit-tests.md decided: nothing a pattern holds makes either call throw another error. The coverage gate passes with it.
- A nested repeat multiplying past 1000, such as (x{50}){50}, which the refusal text names, has no case. It throws from the same compile call as a{1001}.

## NoteGrep (Search)

### find

```text
find(request, order)
  [y] SearchPattern.compile fails -> Outcomes.failure(step, message)
  [i] admitted none -> empty hits, as today
  scan each admitted note
    [y] expression.matchAll(content), linear on a long line
    [y] match index counts UTF-16 units, so the excerpt cuts around the match
    [i] no match -> no hit, as today
```

- note-grep.test.ts: refuses a backreference by naming it; finishes a run of wildcards over a long line in under a second; finishes a nested quantifier anchored at the end in under a second; cuts the excerpt around the match, counting offsets as JavaScript does
- Every existing NoteGrep.find case runs through NoteGrep.searched and NoteGrep.scan with RE2JS

Gaps:

- The plan's dentist timing case promised "with no hits"; the test asserts only the time.

## TagReader (Search)

### findTagsMatching

```text
findTagsMatching(pattern)
  [y] SearchPattern.compile fails, RE2 refusal -> empty listing
  [y] SearchPattern.compile fails, not JavaScript syntax -> empty listing
  [y] RE2JS.test per tag name, linear on (a+)+b
  [i] matching rows sorted and capped, as today
```

- tag-reader.test.ts: finishes a catastrophically backtracking pattern in under a second; returns an empty result when RE2 cannot run the expression; returns an empty result when the expression will not compile

Gaps:

- The plan's timing case promised "matching no tag"; the test asserts only the time.

## SearchToolsService (Engine)

### grep

```text
grep(pattern)
  [y] NoteGrep.find fails with the unsupported text -> refusal carrying it
```

- harness-tools-grep.test.ts: refuses a pattern RE2 cannot run, giving the reason

Gaps:

- None.
