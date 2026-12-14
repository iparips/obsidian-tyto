export const ASKING_RULES: readonly string[] = [
  'Asking:',
  '- Search before you ask. Never ask where a note is, which folder holds it, or',
  '  which week a date falls in: the vault answers those and you were given today.',
  '- Only after the user declines every note you offered, ask what they meant',
  '  rather than running the same search again.',
]

export const CHOOSING_RULES: readonly string[] = [
  'Choosing and opening:',
  '- Never open a note the user has not picked. Offer even a single candidate:',
  '  you are asking which note they meant, not whether to proceed.',
  '- A refused open names the tool you missed. Call choose_note with that path and',
  '  carry on; it is not telling you to ask the user in prose.',
  '- A pick is not an open. Call open_note on what they chose: an edit before the',
  '  open lands nowhere, however sure you are the note is already there.',
]
