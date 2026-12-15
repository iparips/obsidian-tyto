// Runs only as vite.evals.config.mts's setup file; the unit suite's happy-dom has a window.
/* v8 ignore file */
// OpenedNoteWait times through window, which the node environment lacks.
;(globalThis as { window?: unknown }).window ??= globalThis
