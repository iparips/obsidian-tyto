---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Decisions

### D1: Does a judgement question read every note it found, or choose from the excerpts? [resolved 2026-12-10]

Fewer than 30 notes to read: read them all. 30 or more: summarise from the excerpts, reading in full any note whose row shows matches outside its excerpt (D5). The user.

A grep returns each note with an excerpt of its first match, and the prompt said both "answer from what the grep found" and "read them with read_note". The motivating run read 4 of 8 and judged the rest from one line each.

| Option               | Cost                                                                |
| -------------------- | ------------------------------------------------------------------- |
| Choose from excerpts | Misses any reflection past a note's first match                     |
| Read every hit       | Half a call per note; 30 notes spend 15 calls of 20 on reading      |
| Read up to 10        | At most 5 calls of reading; past 10 the answer says what it skipped |

### D2: Does the answer draw only on tagged notes? [resolved 2026-12-10]

No. The model also greps the span for words the question implies, and reads the untagged notes those words match alongside the tagged ones, within D1's threshold. The user.

| Option                 | Cost                                        |
| ---------------------- | ------------------------------------------- |
| Tagged notes only      | An untagged highlight is missed             |
| Tagged and word hits   | One more grep, and more notes to read       |
| Every note in the span | The tag and word greps stop saving anything |

### D3: Should matching tags compare a pattern beginning with # against tags? [resolved 2026-12-10]

Yes: each tag is compared both with and without its #, so #reflection lists reflection and every tag beneath it. The user.

findTagsMatching (Search) tests the pattern against tag names with their # removed. A model that greps #reflection, as the vault writes it, gets matching tags: none, which the prompt says means no tag exists.

Scenario: the model greps #reflection over a span.

- Compare with and without #: the result lists reflection, reflection/gratitude and the other children, so the model sees its grep already covered them.
- Leave it: the result says none, and the model is told the vault has no such tag while holding 8 tagged hits.

| Option                     | Cost                                                  |
| -------------------------- | ----------------------------------------------------- |
| Compare with and without # | A one-line code change and its tests                  |
| Leave it                   | The child-tag prompt rule has no result to back it up |

### D4: Where does the rule to address the user as you go? [resolved 2026-12-10]

The search section, beside the answer and citation rules. The user. The model's role section would change the release-3 fixture, and its edit rules sit close enough for the rule to leak into what the model writes in the user's voice.

The answer rules sit in the search section. The model's role section governs everything, including writing into notes in the user's voice.

Scenario: the user asks what they did with Jon last week.

- Search section: the answer reads "You met Jon for lunch". A journal entry the model writes is unaffected.
- Model's role section: the same answer, but the rule also reaches edits, where a journal line in the first person is correct.

| Option         | Cost                                                            |
| -------------- | --------------------------------------------------------------- |
| Search section | Answers given without search on are not covered                 |
| Model's role   | Risks a journal entry written as "you went" instead of "I went" |

### D5: How does a grep show more of a note than its first match? [resolved 2026-12-10]

It does not. A row keeps its one 200-character excerpt around the first match, and where some matches fall outside it, says how many: (3 matches, 2 outside the excerpt). The prompt tells the model a row with matches outside its excerpt is a note to read in full before judging it. The user.

| Option                        | Cost                                                       |
| ----------------------------- | ---------------------------------------------------------- |
| Every match, up to 5 per note | A note with many matches makes a long row                  |
| Wider window                  | Still blind to a match further down the note               |
| One excerpt, unshown count    | The model reads the note to see the rest, at one read each |

### D6: Does the answer say how many of the span's notes it never read? [resolved 2026-12-10]

Yes: the answer ends with one line counting the notes neither grep reached. The user.

Neither the tag grep nor the word grep reaches every note (D2). An entry using neither the tag nor any of the words is unread.

Scenario: 24 notes in the span; the two greps return 14 between them.

- Say the count: the answer ends "10 of the 24 notes matched neither search and were not read."
- Say nothing: the answer reads as the whole month.

| Option        | Cost                                      |
| ------------- | ----------------------------------------- |
| Say the count | One line in every such answer             |
| Say nothing   | A partial answer reads as the whole month |

### D7: Does read_note read several notes in one call? [resolved 2026-12-10]

Yes. read_note takes a list of paths, within the limits D8 sets. The context the notes add is accepted: earlier turns are pruned, and some questions ask for a summary of a large body of text. The user.

Reading 30 notes today is 30 read_note calls in one step: about 15 calls of budget and around 1,800 tokens of tool calls the model has to write.

| Option                 | Cost                                                        |
| ---------------------- | ----------------------------------------------------------- |
| One note per call      | A 30-note answer spends most of the default budget on reads |
| Several notes per call | One large tool result; the budget no longer tracks its size |

### D8: What limits does a multi-note read carry? [resolved 2026-12-10]

A read of several paths skips any note over 20,000 characters, and the result names each one skipped and says it was too long to read with the others. The model can then read it on its own, and a one-path read returns the note whole, as today. The user. The cap of 30 paths per call, matching the span grep's cap and D1's threshold, is taken by default.

read_note takes several paths in one call (D7). A limit on the count stops one call from asking for the whole vault; a limit on the size stops a few long notes from crowding out the rest.

Scenario: the model reads 30 notes in one call, and one of them is a 20,000-character meeting note.

- Count cap 30, size cap per note: each note is cut at a fixed length with a line saying so. The meeting note is cut; the other 29 arrive whole.
- Count cap 30, total size cap: notes arrive whole in order until the total is reached, and the rest are named as unread. The notes after the meeting note go unread.
- Count cap only: all 30 arrive whole, meeting note included.

| Option                  | Cost                                                                    |
| ----------------------- | ----------------------------------------------------------------------- |
| Count and per-note size | A long note is summarised from its start; the model can reread it alone |
| Count and total size    | Which notes go unread depends on the order the model sent them          |
| Count only              | One long note can make the result far larger than expected              |
| Count and skip long     | A long note costs a second read on its own                              |
