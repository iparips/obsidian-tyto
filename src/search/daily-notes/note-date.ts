// The date a daily note's path was given.
export class NoteDate {
  constructor(
    readonly path: string,
    readonly isoDate: string,
    // True only where the year came from D8's rule: no year token, no year folder, no weekday.
    readonly yearAssumed: boolean,
  ) {}
}
