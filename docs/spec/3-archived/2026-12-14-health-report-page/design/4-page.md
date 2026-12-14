---
created: 2026-12-14
updated: 2026-12-14
---

# The Page

## Built With Bun, No New Dependency

- The page's code is plain browser JavaScript in scripts/report-page/page/, ES modules with no imports from node_modules. Plain DOM, not Preact: a .jsx file would need a lint parser the repo does not configure, and Preact without JSX is longer than the DOM it would replace.
- PageHtml (Report, new) bundles page/main.mjs with Bun.build, format iife, target browser, and inlines the single output in a script tag. Bun.build returns the bundle in memory when no outdir is given, checked under bun 1.3.13, so nothing is written beside the page. bun run report already runs under bun.
- page/page.css is read and inlined in a style tag. Colours are custom properties on :root, redefined under prefers-color-scheme: dark.
- The inlined bundle and stylesheet have every </script and </style closed off as <\/script and <\/style, so neither can end its tag early. PageHtml.escapeScript does it.
- The page's code builds its DOM with createElement and textContent, never innerHTML, which the lint's @microsoft/sdl/no-inner-html flags. Finding messages are tool text, so textContent also keeps them inert.

## Data Embedded, Not Beside

The data sits in the page as a script tag of type application/json with id report-data, and page/main.mjs parses its text.

- A file beside the page would need fetch, which Chrome refuses under file://. Embedding is the only way the page opens from disk.
- Every < in the JSON is written as the escape \u003c, which JSON.parse reads back as <, so no finding's message can close the tag. PageHtml.escapeJson does it.
- Today's data is 578 files with their findings, well under a megabyte.

## The Treemap

Squarified (Bruls, Huijsing and van Wijk), written in page/treemap-layout.mjs as a pure function of a folder and a rectangle, so it is unit tested without a DOM.

- A folder's rectangle loses a 16px header strip for its name and value, and 2px padding, before its children are laid in it. Children are sorted by size, largest first, so the layout is stable across categories and toggles of colour.
- A box's size is its lines of code, minimum 1, so an empty file still shows. A folder's size is the sum beneath it.
- The map draws the zoomed folder's whole subtree, files as filled boxes and folders as outlined frames, in one SVG. A box too small for its name, under 40 by 14px, drops the label and keeps the title tooltip.
- Re-layout runs on zoom, on a scope change, and from a ResizeObserver on the map pane, so dragging a divider redraws to fit.

## Colour And Hatching

- Fill: --band-none grey, --band-moderate ochre, --band-high red, by the file's band in the colour category. A cell that is not run or not in scope fills with --band-none at half opacity and carries a dashed outline.
- Hatch: a second SVG rect over the box, filled with one of two patterns in the SVG's defs. Sparse is a 45-degree line every 8px; dense is lines at 45 and 135 degrees every 4px. Lines are 1px in --hatch, near-black in light mode and near-white in dark, so they read on all three fills.
- No hatch below moderate, when the second category is unset, or when its cell is not run or not in scope.
- The legend under the toolbar names both categories with their levels from the data's categories list, so the numbers live once, in categories.mjs.

## Panes And Controls

A toolbar on top, then a CSS grid of tree, divider, map, divider, details, at 22%, 1fr and 30% to start.

- Toolbar: colour by, hatch by (with none), window (week to all, for Hotspots and Changes), and Report scope: Source files, Test files or All files, Source files on load. Test files are anything in a tests folder and src/testUtils. In Test files the legend adds that ESLint and coverage do not cover them, since every such cell reads not in scope. The page's date and any input that did not run show at its right.
- Dividers: a pointerdown captures the pointer, and pointermove sets the two neighbouring grid columns, each at least 160px.
- Tree: one row per folder or file, an expand arrow on folders, and the value in the colour category right-aligned. A Sort by value button toggles between value, highest first, and name. src's top-level folders show on load.
- Details: the selected path, with a copy button when it is a file, then the findings of each chosen category grouped by file. A not-run category shows its step and outcome instead. Then Coverage: the four metrics as a percentage with covered of total, the highest CRAP with its label, and a link to the vitest page. A folder combines the files beneath it under the test toggle and names the file holding its highest CRAP; its link opens vitest's folder page, which counts only the folder's own files. Last, a Size section under the test toggle: a file's lines of code, or a folder's immediate child folders and files, its files and the sub-directories holding them, and its total lines of code.

## One State, Three Panes

PageStateRepository (Report, new) holds what the user chose: colour, hatch, window, report scope, selected path, zoom path, sort, and the expanded folders. Each pane subscribes and redraws from it; no pane writes another's DOM.

- Selecting a folder anywhere sets selected and zoom to it and expands its ancestors in the tree. Selecting a file sets selected and expands its ancestors, leaving zoom.
- The map's breadcrumb, src / engine / turn, sets zoom to the segment clicked, which is the way back out.
- Changing the scope so the selected file is left out selects its nearest remaining folder, and zoom moves up to the nearest folder still holding files.
- The address carries path, colourBy, hatchBy (none for unset), window and scope (source, test or all), with the path's slashes literal. Each change pushes a history entry, so back and forward step through selections; loading or editing the address restores them. An unknown value falls back to its default, and a path the tree lacks moves up to the nearest folder it holds.
- The map marks the selection with an accent outline drawn over everything and inset within the box, with a thin halo inside it, so it shows evenly on all four sides and on any fill.
- The tree's folders and their values come from FolderTree (Report, new), rebuilt when the scope changes, so every sum and the map's layout see the same files.
