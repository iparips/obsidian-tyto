export class MarkdownText {
  // Safe inside a table cell or a list item: a note's text carries pipes, angle brackets and newlines.
  static escape(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/\|/g, '\\|')
      .replace(/\r?\n/g, '<br>')
  }
}
