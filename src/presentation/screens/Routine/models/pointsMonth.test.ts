import {
  canShiftMonth,
  monthOf,
  monthsBetween,
  monthTitle,
  shiftMonth,
} from "./pointsMonth";

it("SHOULD take the month of a day AND move it across years", () => {
  expect(monthOf("2026-12-24")).toBe("2026-12");
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  expect(monthsBetween("2026-10", "2027-01")).toBe(3);
});

it("SHOULD stop the arrows at the current month AND at 24 months back", () => {
  expect(canShiftMonth("2026-12", "2026-12", 1)).toBe(false);
  expect(canShiftMonth("2026-11", "2026-12", 1)).toBe(true);
  expect(canShiftMonth("2024-12", "2026-12", -1)).toBe(false);
  expect(canShiftMonth("2025-01", "2026-12", -1)).toBe(true);
});

it("SHOULD name the month in the language", () => {
  expect(monthTitle("2026-12", "en-US")).toBe("December 2026");
});
