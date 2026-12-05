// OpenedNoteWait times through window, which the node environment lacks.
;(globalThis as { window?: unknown }).window ??= globalThis
