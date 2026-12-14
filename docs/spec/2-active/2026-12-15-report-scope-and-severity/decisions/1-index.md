---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions

Every decision this spec raised. None is open, and no assumption remains.

- [2-requirements.md](2-requirements.md) - D1 to D6: the scope setting, CRAP outside coverage, panel order, the knock-on to 2026-12-14b, and the harness as source
- [3-design.md](3-design.md) - D7 to D9: the setting's form, what worst means for a file's findings, a folder heading's colour

The requirements' two assumptions, that vitest lists unrun files and that fallow scores a file missing from coverage, were checked on 2026-12-15 and hold. design/3-scope-setting.md gives the evidence. So does the design's own, that vite.config.mts lints clean importing a .mjs: a stdin lint of the edited config under eslint.config.mjs exited 0.
