import { canShift, shiftWeek, weekLabel, weekOf } from "./balanceWeek";

const t = ((key: string, params: Record<string, string>) =>
  `${key}|${Object.values(params).join("|")}`) as never;

describe("weekLabel", () => {
  it("SHOULD say the month once WHEN the week is inside one", () => {
    expect(
      weekLabel({ from: "2026-12-21", to: "2026-12-27" }, "pt-BR", t),
    ).toBe("routines.balance.weekLabelSameMonth|21|dez|27");
    expect(
      weekLabel({ from: "2026-12-21", to: "2026-12-27" }, "en-US", t),
    ).toBe("routines.balance.weekLabelSameMonth|21|Dec|27");
  });

  it("SHOULD name both months across a month AND a year boundary", () => {
    expect(
      weekLabel({ from: "2026-12-28", to: "2027-01-03" }, "pt-BR", t),
    ).toBe("routines.balance.weekLabel|28 dez|3 jan");
    expect(
      weekLabel({ from: "2026-12-28", to: "2027-01-03" }, "en-US", t),
    ).toBe("routines.balance.weekLabel|Dec 28|Jan 3");
  });
});

describe("weeks", () => {
  it("SHOULD give the Monday-Sunday range of any day, across a year", () => {
    expect(weekOf("2026-12-23")).toEqual({
      from: "2026-12-21",
      to: "2026-12-27",
    });
    expect(weekOf("2027-01-01")).toEqual({
      from: "2026-12-28",
      to: "2027-01-03",
    });
  });

  it("SHOULD shift by whole weeks", () => {
    expect(shiftWeek("2026-12-21", 1)).toBe("2026-12-28");
    expect(shiftWeek("2026-12-21", -2)).toBe("2026-12-07");
  });

  it("SHOULD stop 26 weeks from the current one in both directions", () => {
    const today = "2026-12-23";
    const farBack = shiftWeek("2026-12-21", -26);
    const farAhead = shiftWeek("2026-12-21", 26);

    expect(canShift("2026-12-21", today, -1)).toBe(true);
    expect(canShift(farBack, today, -1)).toBe(false);
    expect(canShift(farBack, today, 1)).toBe(true);
    expect(canShift(farAhead, today, 1)).toBe(false);
    expect(canShift(farAhead, today, -1)).toBe(true);
  });
});
