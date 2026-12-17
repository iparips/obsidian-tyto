---
created: 2026-12-18
updated: 2026-12-18
---

# Decisions: Saying Search Is Off, Design

The design raises no open decision. D1 and D2, in [the requirements' decisions](../1-requirements/2-decisions.md), are designed as settled.

## Assumptions

- SettingsTabOpener (Settings) calls app.setting.open, then app.setting.openTabById with the plugin's id, the order plugins that open their own tab use. If openTabById alone shows the window, or open after it resets the tab, the hand check on the link shows it and the order is a one-line change.
- The panel's click listener in entry-markdown-render.ts handles only a.internal-link, so a click on the rendered obsidian:// link falls to Obsidian's own handling of an external link, which follows it. If it does not, on desktop or a phone, the listener gains a branch for an obsidian:// href that hands it to window.open.
- A question with no note open gets the search-off reply from the system prompt's rules alone, since the prompt is sent whatever the session is bound to, and NoNoteBoundMessage (Model) speaks only of edits. If the model answers "open a note" instead, NoNoteBoundMessage gains a line with search off sending questions to the search-off reply.
- The model gives the fixed reply close enough to verbatim that the setting's name and the link both survive, as the question eval checks. If it paraphrases them away, the rules' wording is what changes, not the eval.
