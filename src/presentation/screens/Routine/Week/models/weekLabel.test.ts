import { weekLabel, weekRange } from "./weekLabel";

function t(key: string, params?: Record<string, unknown>) {
  return [key, ...Object.values(params ?? {})].join("|");
}

describe("weekLabel", () => {
  it("SHOULD name the month once in one month", () => {
    expect(weekRange("2026-12-21", "en-US", t as never)).toBe(
      "routines.week.range|21|27 Dec",
    );
    expect(weekRange("2026-12-21", "pt-BR", t as never)).toBe(
      "routines.week.range|21|27 dez",
    );
  });

  it("SHOULD name both months across two", () => {
    expect(weekRange("2026-11-30", "en-US", t as never)).toBe(
      "routines.week.range|30 Nov|6 Dec",
    );
  });

  it("SHOULD say this week, weeks ago AND weeks ahead with the singular forms", () => {
    const today = "2026-12-23";

    expect(weekLabel("2026-12-21", today, "en-US", t as never)).toContain(
      "routines.week.thisWeek",
    );
    expect(weekLabel("2026-11-30", today, "en-US", t as never)).toContain(
      "routines.week.weeksAgo|3",
    );
    expect(weekLabel("2026-12-14", today, "en-US", t as never)).toContain(
      "routines.week.weekAgo",
    );
    expect(weekLabel("2027-01-04", today, "en-US", t as never)).toContain(
      "routines.week.weeksAhead|2",
    );
    expect(weekLabel("2026-12-28", today, "en-US", t as never)).toContain(
      "routines.week.weekAhead",
    );
  });
});
