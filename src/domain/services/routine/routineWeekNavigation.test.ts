import { canShiftWeek, shiftWeek, weekOffset } from "./routineWeekNavigation";

const today = "2026-12-23";
const monday = "2026-12-21";

describe("routineWeekNavigation", () => {
  it("SHOULD shift a Monday by whole weeks", () => {
    expect(shiftWeek(monday, 1)).toBe("2026-12-28");
    expect(shiftWeek(monday, -3)).toBe("2026-11-30");
  });

  it("SHOULD allow 26 weeks either way AND refuse the 27th", () => {
    expect(canShiftWeek(shiftWeek(monday, 25), today, 1)).toBe(true);
    expect(canShiftWeek(shiftWeek(monday, 26), today, 1)).toBe(false);
    expect(canShiftWeek(shiftWeek(monday, -25), today, -1)).toBe(true);
    expect(canShiftWeek(shiftWeek(monday, -26), today, -1)).toBe(false);
  });

  it("SHOULD count the weeks from the current one", () => {
    expect(weekOffset(monday, today)).toBe(0);
    expect(weekOffset("2026-11-30", today)).toBe(-3);
    expect(weekOffset("2027-01-04", today)).toBe(2);
  });
});
