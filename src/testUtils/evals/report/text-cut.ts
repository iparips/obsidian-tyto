const MAX_LENGTH = 600

// A long actual, such as a whole note, cut so a report stays readable; the log's diff holds the rest.
export class TextCut {
  static cut(text: string): string {
    if (text.length <= MAX_LENGTH) return text
    return `${text.slice(0, MAX_LENGTH)}… (${text.length - MAX_LENGTH} characters dropped)`
  }
}
