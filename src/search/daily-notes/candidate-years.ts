// The years a yearless tail may take, in the order to try them.
export class CandidateYears {
  constructor(
    readonly years: readonly number[],
    readonly assumed: boolean,
    // D8's bound, today plus 7 days. Null where the year is not assumed.
    readonly latest: Date | null,
  ) {}
}
