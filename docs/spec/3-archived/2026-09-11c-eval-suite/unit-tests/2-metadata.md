---
created: 2026-12-05
updated: 2026-12-05
---

# Unit Tests: Metadata

## InlineTagScanner

### scan

```text
strip fenced code blocks and inline code spans
for each # at line start or after whitespace
  take the run of letters, digits, _, - and /
  keep it when the run holds a non-digit
```

```text
a tag after a space returns it with its hash
a tag at the start of a line returns it
a nested tag returns it whole, with no parent tag
a tag ending at punctuation stops before the punctuation
mixed case is returned as written
not a tag
  a heading's hash followed by a space
  a run of digits only, such as #2026
  a hash inside a word
  a hash inside a wikilink or after a URL's slash
  a hash inside a fenced code block
  a hash inside an inline code span
a tag written twice returns it twice, since the count is TagReader's
```

## NoteMetadataParser

### parse

```text
frontmatter = lines between an opening --- on line 1 and the next ---
yaml-parse it, or none when it fails
tags = InlineTagScanner.scan(the text after the block)
```

```text
a note with frontmatter answers the parsed object under frontmatter
a note with no frontmatter answers no frontmatter and its inline tags
a --- that is not on the first line opens no frontmatter
an unclosed block opens no frontmatter, and its text is scanned as body
YAML that fails to parse answers no frontmatter
a hash inside the frontmatter is not an inline tag
```

## Mock parseFrontMatterTags And getAllTags

### getAllTags

```text
inline tags as cached, then parseFrontMatterTags(frontmatter), null when both are empty
parseFrontMatterTags reads every key matching tags or tag, ignoring case
  a list keeps each entry, a string splits on commas and whitespace
  each entry hashed unless already hashed, empty ones dropped
```

```text
frontmatter tags as a flow list are hashed
frontmatter tags as a block list are hashed
frontmatter tags as a comma-separated string split into one tag each
a tag key beside a tags key reads both
a Tags key in capitals is read
an entry already hashed is not hashed twice
an empty entry from a trailing comma is dropped
a note with neither answers null
the existing stated-tags tests in tag-reader.test.ts pass unchanged
```

## The Sample Vault Against Obsidian

### every note's tags

```text
for each note in SampleVault.load(): getAllTags(fakeVault.getFileCache(note)) ?? [] equals evals/obsidian-tags.json[path]
```

```text
each note's tags equal what Obsidian recorded for it
every note in the vault has an entry in the fixture, and every entry names a note
skipped, naming the acceptance check, while evals/obsidian-tags.json is absent
```

## TagReader Over Parsed Notes

In src/search/tests, so the reader the model calls is the one checked.

```text
a note with frontmatter and inline tags counts once per tag
a tag in a code block is not tallied
a nested tag is tallied whole
a note rewritten mid-test is tallied from its new text
```
