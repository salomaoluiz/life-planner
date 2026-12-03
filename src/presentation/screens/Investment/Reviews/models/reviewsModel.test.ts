import {
  addDays,
  agendaDots,
  averageInterval,
  badgeOf,
  daysBetween,
  isPreset,
  localToday,
  monthLabels,
  windowDays,
} from "./reviewsModel";

describe("reviewsModel", () => {
  it("SHOULD count days between dates AND add days without a time zone shift", () => {
    expect(daysBetween("2026-12-03", "2026-12-10")).toBe(7);
    expect(daysBetween("2026-12-03", "2026-11-30")).toBe(-3);
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("SHOULD write the local day AND the window like the API (end of month clamped)", () => {
    expect(localToday(new Date(2026, 11, 3))).toBe("2026-12-03");
    expect(windowDays("2026-12-03", 6)).toBe(182);
    expect(windowDays("2026-08-31", 6)).toBe(181);
    expect(windowDays("2026-08-31", 1)).toBe(30);
  });

  it("SHOULD choose the badge by the days until the review is due", () => {
    expect(badgeOf(-3)).toEqual({
      count: 3,
      key: "investment.reviews.badge.overdue",
      tone: "expense",
    });
    expect(badgeOf(0).key).toBe("investment.reviews.badge.today");
    expect(badgeOf(4)).toMatchObject({ count: 4, tone: "income" });
  });

  it("SHOULD place a dot per asset inside the window AND mark the overdue ones", () => {
    const dots = agendaDots(
      [
        { assetId: "late", nextReviewOn: "2026-11-30" },
        { assetId: "mid", nextReviewOn: "2027-03-04" },
        { assetId: "far", nextReviewOn: "2027-09-01" },
      ],
      "2026-12-03",
      6,
    );

    expect(dots[0]).toMatchObject({ left: 1, overdue: true });
    expect(dots[1]?.left).toBeGreaterThan(40);
    expect(dots[1]?.left).toBeLessThan(60);
    expect(dots[2]?.left).toBe(98.5);
  });

  it("SHOULD name the months of the window AND the average interval", () => {
    expect(monthLabels("2026-12-03", 3, "en-US")).toEqual([
      "Dec",
      "Jan",
      "Feb",
    ]);
    expect(averageInterval(24, 182)).toBe(7.6);
    expect(averageInterval(0, 182)).toBe(0);
    expect(isPreset(6)).toBe(true);
    expect(isPreset(5)).toBe(false);
  });
});
