---
created: 2026-12-14
updated: 2026-12-14
---

# The Obsidian Mock

Per D1.1, the mock's eight classes each get a file, in a folder beside the entry file. The entry keeps its path, src/testUtils/\_\_mocks\_\_/obsidian.ts, so both vitest aliases and the three tests importing NOTICES or REGISTERED_ICONS by path stay as they are.

Genuine: a reader looking for how the mock fakes Notice or Setting finds it by file name, and the entry lists everything the obsidian module offers tests in one screen of re-exports.

## Layout

The folder is src/testUtils/\_\_mocks\_\_/obsidian (new). Files import only their siblings, never the entry, so no import cycle forms.

| Today, in obsidian.ts                                                                                                     | New file in obsidian/ |
| ------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| FileStats, TAbstractFile, TFile, TFolder, normalizePath                                                                   | files.ts              |
| EditorPosition, Editor, MarkdownFileInfo, MarkdownView                                                                    | markdown-view.ts      |
| Plugin                                                                                                                    | plugin.ts             |
| ItemView                                                                                                                  | item-view.ts          |
| PluginSettingTab                                                                                                          | plugin-setting-tab.ts |
| Notice, NOTICES                                                                                                           | notice.ts             |
| Setting                                                                                                                   | setting.ts            |
| Loc, Pos, TagCache, FrontMatterCache, CachedMetadata, MetadataCache, getAllTags, parseFrontMatterTags and its two helpers | metadata-cache.ts     |
| ListedFiles, DataAdapter, App, WorkspaceLeaf, Command, Workspace, Vault                                                   | app.ts                |
| moment, REGISTERED_ICONS, addIcon                                                                                         | stay in obsidian.ts   |

Nine files. moment and the icons stay in the entry since they are a re-export and a two-line registry. Each type, class and function keeps its name and its comment, moved verbatim.

## What The Split Showed Unused

Once the classes sat in files of their own, fallow reported five members nothing calls: Modal's three, PluginSettingTab.containerEl and Setting.addButton. In the one file they had been hidden. Modal has no reference anywhere, per fallow's --trace, and grep finds no caller for the other two, so all five are deleted, modal.ts with Modal.

The entry then reads:

```typescript
// src/testUtils/__mocks__/obsidian.ts, rewritten
// Obsidian bundles moment and exports it; this mock stands in for that export.
export { default as moment } from 'moment'
export * from './obsidian/files'
export * from './obsidian/markdown-view'
export * from './obsidian/plugin'
export * from './obsidian/item-view'
export * from './obsidian/plugin-setting-tab'
export * from './obsidian/notice'
export * from './obsidian/setting'
export * from './obsidian/metadata-cache'
export * from './obsidian/app'
// REGISTERED_ICONS and addIcon follow, unchanged.
```

## The Lint Override Follows The Files

eslint.config.mjs line 109 turns two obsidianmd rules off for the mock alone: it creates elements the way Obsidian's own code is mocked, and imports moment. Its files glob widens from src/testUtils/\_\_mocks\_\_/obsidian.ts to src/testUtils/\_\_mocks\_\_/\*\*/\*.ts, comment unchanged, so the three classes that call document.createElement keep the exemption.

## What Checks It

No unit test is added: every test that imports obsidian runs through the entry, and the metadata tests under src/testUtils/metadata/tests exercise getAllTags and parseFrontMatterTags. bun run test passing unchanged, with lint clean and the report showing no max-classes-per-file finding, is the check.
