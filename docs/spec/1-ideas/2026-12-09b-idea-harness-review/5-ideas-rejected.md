# Ideas Rejected

Poor fit for mobile

- Shadow git checkpoints (Vault Operator, Cline). Need Node fs or a git binary. Idea 6 gets the same result in memory.
- Semantic search and embeddings (Vault Operator). A local model and index, desktop only.
- Persistent memory with a fact store (Vault Operator). Node database, and a large privacy surface for a plugin whose pitch is that nothing leaves but the turn.

Poor fit for voice note editing

- Tree sessions and forking (Pi). No way to navigate a tree by voice; undo covers "go back".
- Per-tool approval prompts (Cline, Vault Operator). A prompt per write defeats hands-free use. choose_note as permission is the better shape.
- Canvas, Bases and office documents (Vault Operator). Outside single-note editing.
- Skill trigger regexes (Vault Operator). A heuristic that Tyto's declared applicable_skills makes unnecessary.
- Cheap-model routing and flagship escalation (Vault Operator). Tyto's turns are already short and on a cheap model.

Poor fit for cheaper models

- SEARCH/REPLACE blocks in reply text and per-model edit formats (Aider). Tool calls give structure for free; a text format is one more thing a weak model gets wrong.
- Edit-distance fuzzy replacement (Aider). Disabled in Aider's own code. In prose, a near match is often the wrong sentence.
- First match wins on an ambiguous anchor (Aider), or an expected-count argument (Vault Operator). A wrong silent edit in a personal note is worse than a refusal.

Not yet worth the cost

- Summary compaction (Pi, OpenCode). Needs a model call and a place to show it. Do idea 1 first and measure whether anything is left to fix.
- Protocol and provider split (Pi, OpenCode). Right when a second provider lands; the README says Mistral only.
- Per-model system prompts (OpenCode, Aider's flags). Multiplies the release-3 fixture. Revisit if a second default model appears.
- Steering a running turn with a new utterance (Pi). Appealing for voice, but it changes the turn model. Its own spec.
- Batch edits matched against the original (Pi). Would end one-edit-per-step, but the insert tools' anchors interact, and the prompt rewrite is wide.

Considered and deferred, in rough order: harness-built wikilink text with fileToLinktext, a diff shown before write_note is confirmed, a backlinks tool, a protected-paths file, tool-owned prompt guidance, a skill description cap.
