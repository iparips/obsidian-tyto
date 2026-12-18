---
created: 2026-12-18
updated: 2026-12-18
---

# Acceptance Criteria: Saying Search Is Off

## Setup

- A test vault with a configured Mistral API key, holding a note that records a walk taken last week, besides the open one
- Allowed commands left at the default, daily-notes, which is what a new install has
- Tyto's "Search the vault to answer questions" toggle off
- A scratch note open, and the Tyto panel open beside it

### A question with search off gets a reply naming the setting

```gherkin
Given search is off
When  the user asks "which walk did I do last week"
Then  the panel reply says searching the vault is turned off
And   it names "Search the vault to answer questions"
And   the open note is unchanged
```

### The settings link opens Tyto's settings

```gherkin
Given the panel shows a search-off reply
When  the user clicks the settings link in it
Then  Obsidian's settings open on Tyto's tab, with the search toggle in view
```

Runs on desktop and a phone, tapping on the phone. If the link does nothing on the phone only, the rendered obsidian:// link is not followed there, rather than the handler failing.

### Turning search on makes the same question work

```gherkin
Given the user turned search on through the link, in the same session
And   did not press Reset
When  the user asks the same question again
Then  Tyto searches and answers in the panel, naming the note it read
```

### A question with no command allowed gets the same reply

```gherkin
Given search is off
And   the allowed commands list is emptied
When  the user asks "which walk did I do last week"
Then  the panel reply says searching the vault is turned off, and links to the setting
```

### A question with no note open gets the same reply

```gherkin
Given search is off
And   no note is open, the panel beside an empty tab
When  the user asks "which walk did I do last week"
Then  the panel reply says searching the vault is turned off, and links to the setting
And   it does not ask the user to open a note
```

### Dictation still works with search off

```gherkin
Given search is off
When  the user says "buy bread and eggs"
Then  the content is written into the open note
And   the reply says nothing about search
```

### A question about the open note is answered with search off

```gherkin
Given search is off
And   the open note holds a list with unticked items
When  the user asks "what is left on this list"
Then  the panel reply names the unticked items
And   the open note is unchanged
```

If the items are written into the note instead, the model took the question for dictated content.

### A new user learns about search from the README

```gherkin
Given someone reads only the README's What It Does and Getting Started
When  they reach the end of Getting Started
Then  they know questions about their notes need search turned on, and where the toggle is
```
