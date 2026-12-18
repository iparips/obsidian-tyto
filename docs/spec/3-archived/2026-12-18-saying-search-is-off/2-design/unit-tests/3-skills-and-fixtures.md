---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: The Skill Section And The Fixtures

## SkillSection (Model)

### build

Tests in src/model/prompt/tests/system-prompt-search-off-sections.test.ts (new), since system-prompt-skills.test.ts sits at the 120-line lint limit. The search-on cases are the existing ones in system-prompt-skills.test.ts.

```text
no skills: nothing; else rules(searchEnabled) and the catalogue, as today
```

```text
skills defined, search off
  carries the search-off note rules beside the catalogue
no skills
  adds no section, whatever searchEnabled is
```

### rules

Tests in src/model/prompt/tests/system-prompt-search-off-sections.test.ts (new), since system-prompt-skills.test.ts sits at the 120-line lint limit. The search-on cases are the existing ones in system-prompt-skills.test.ts.

```text
rules lines up to the note rules
searchEnabled ? searchNoteRules : searchOffNoteRules
the remaining lines and reachRules, as today
```

```text
skills defined, search off
  tells the model to reach the skill's note with a listed command where one opens it
  says reaching it otherwise needs search, so give the search-off reply
  says nothing of a search built on a guess, or of a searched path the user picks
skills defined, search on
  keeps the search note rules
```

## SystemPrompt (Model)

### build

Tests in src/model/prompt/tests/system-prompt-fixtures.test.ts.

```text
release 3 prompt: no commands, no search, no skills
  produces the re-recorded release-3-prompt.txt
every section on
  produces the re-recorded every-section-prompt.txt
```
