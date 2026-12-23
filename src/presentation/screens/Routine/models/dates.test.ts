import { localToday, toIsoDay, toPickerDate } from "./dates";

it("SHOULD write a local day as YYYY-MM-DD", () => {
  expect(toIsoDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  expect(localToday(new Date(2026, 11, 21))).toBe("2026-12-21");
});

it("SHOULD read a day at noon, so the same day comes back", () => {
  const date = toPickerDate("2026-12-21");

  expect(date.getHours()).toBe(12);
  expect(toIsoDay(date)).toBe("2026-12-21");
});
