# Vault conventions

Write list items in lower case, as they were said. Dates in prose are written YYYY-MM-DD.

## Vault layout

- `0 - Meta/` - vault automation: skills in `Skills/`, note templates in `Templates/`, specs in `Specs/`.
- `1 - Journal/` - dated journal entries in `Weekly/Week-NN/`. Owned by the `journal` skill.
- `5 - Archive/` - local archive: older journal weeks under `<year>/Personal/Journal/<quarter>/`. Weeks are moved here by hand now and then, keeping the latest two in the journal.

## Skills Variables

Skills resolve paths through the variables below. Values are relative to the vault root.

| Skill(s)  | Variable       | Value       |
|-----------|----------------|-------------|
| journal   | JOURNAL_ROOT   | 1 - Journal |
| journal   | JOURNAL_LAYOUT | see below   |
| journal   | ARCHIVE_ROOT   | 5 - Archive |

### JOURNAL_LAYOUT

- `week_folder`: `Weekly/Week-NN`
- `daily_entry`: `MM-DD-Day.md` (e.g. `11-19-Thu.md`)
- `plan`: `Plan.md`
