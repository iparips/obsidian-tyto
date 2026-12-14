// What a step is diagnosed from goes in a block of its own rather than on the
// end of the line: a list of paths or a result listing ten notes is unreadable
// once it wraps. Indented two spaces, so the block sits inside the list item.
export class FencedListItem {
  static of(item: string, language: string, body: string): string[] {
    return [
      item,
      '',
      ...[`\`\`\`${language}`, ...body.split('\n'), '```'].map((line) => `  ${line}`),
      '',
    ]
  }
}
