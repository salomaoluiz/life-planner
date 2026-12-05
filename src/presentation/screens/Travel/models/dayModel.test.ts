import {
  eachDay,
  paceBars,
  percentOfDay,
  toneOfSpent,
  toneOfState,
} from "./dayModel";

describe("eachDay", () => {
  it("SHOULD list every day from the start to the end, both included", () => {
    expect(eachDay("2027-04-29", "2027-05-02")).toEqual([
      "2027-04-29",
      "2027-04-30",
      "2027-05-01",
      "2027-05-02",
    ]);
  });
});

describe("paceBars", () => {
  const day = {
    allowance: { amount: 62500, leftToday: 0, spentToday: 0, usedBp: 0 },
    date: "2027-04-14",
    days: [
      { date: "2027-04-12", spent: 98000 },
      { date: "2027-04-13", spent: 52000 },
      { date: "2027-04-14", spent: 30000 },
    ],
  };

  it("SHOULD draw one bar per trip day with a stub for the future AND today marked", () => {
    const bars = paceBars(day, "2027-04-12", "2027-04-16");

    expect(bars.map((bar) => bar.day)).toEqual(["12", "13", "14", "15", "16"]);
    expect(bars.map((bar) => bar.isFuture)).toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);
    expect(bars[2].isToday).toBe(true);
    expect(bars[3]).toMatchObject({ heightPct: 3, spent: 0 });
  });

  it("SHOULD colour a day by its share of the allowance of today", () => {
    const bars = paceBars(day, "2027-04-12", "2027-04-14");

    expect(bars.map((bar) => bar.tone)).toEqual(["error", "warning", "accent"]);
    // The allowance sits at half of the strip.
    expect(bars[1].heightPct).toBeCloseTo(41.6, 1);
  });

  it("SHOULD scale by the biggest day AND stay accent WHEN there is no allowance", () => {
    const bars = paceBars(
      { ...day, allowance: null },
      "2027-04-12",
      "2027-04-14",
    );

    expect(bars[0]).toMatchObject({ heightPct: 100, tone: "accent" });
  });
});

describe("tones", () => {
  it("SHOULD follow the thresholds of 146: warning from 80%, error above 100%", () => {
    expect(toneOfSpent(7999, 10000)).toBe("accent");
    expect(toneOfSpent(8000, 10000)).toBe("warning");
    expect(toneOfSpent(10000, 10000)).toBe("warning");
    expect(toneOfSpent(10001, 10000)).toBe("error");
  });

  it("SHOULD map the states AND round the percent", () => {
    expect(toneOfState("OK")).toBe("accent");
    expect(toneOfState("NO_DAILY")).toBe("accent");
    expect(toneOfState("WARNING")).toBe("warning");
    expect(toneOfState("OVER")).toBe("error");
    expect(toneOfState("EXHAUSTED")).toBe("error");
    expect(percentOfDay(4883)).toBe(49);
  });
});
