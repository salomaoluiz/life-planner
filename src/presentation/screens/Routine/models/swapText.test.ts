import { occurrenceWhen, shortDay } from "./swapText";

function t(key: string, params?: Record<string, unknown>) {
  return `${key}|${Object.values(params ?? {}).join("|")}`;
}
const base = {
  languageTag: "en-US",
  t: t as never,
  today: "2026-12-23",
};

describe("occurrenceWhen", () => {
  it("SHOULD say today WITH the time", () => {
    expect(
      occurrenceWhen({
        ...base,
        dueDate: "2026-12-23",
        time: { kind: "EXACT", time: "20:00" },
      }),
    ).toBe("routines.swap.when.today|20:00");
  });

  it("SHOULD say tomorrow WITH a period", () => {
    expect(
      occurrenceWhen({
        ...base,
        dueDate: "2026-12-24",
        time: { kind: "ANY" },
      } as never),
    ).toMatch(/^routines\.swap\.when\.tomorrow\|/);
  });

  it("SHOULD give the short date for a later day", () => {
    expect(
      occurrenceWhen({
        ...base,
        dueDate: "2026-12-25",
        time: { kind: "ANY" },
      } as never),
    ).toMatch(
      /^routines\.swap\.when\.date\|routines\.weekday\.short\.5\| 25\|/,
    );
  });
});

describe("shortDay", () => {
  it("SHOULD map Sunday to 7", () => {
    expect(shortDay("2026-12-27", t as never)).toBe(
      "routines.weekday.short.7| 27",
    );
  });
});
