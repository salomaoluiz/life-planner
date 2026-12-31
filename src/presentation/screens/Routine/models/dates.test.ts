import { addDays, localToday, shortDay, toIsoDay, toPickerDate } from "./dates";

it("SHOULD write a local day as YYYY-MM-DD", () => {
  expect(toIsoDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  expect(localToday(new Date(2026, 11, 21))).toBe("2026-12-21");
});

it("SHOULD read a day at noon, so the same day comes back", () => {
  const date = toPickerDate("2026-12-21");

  expect(date.getHours()).toBe(12);
  expect(toIsoDay(date)).toBe("2026-12-21");
});

describe("addDays (spec 174)", () => {
  it("SHOULD move across a month AND a year", () => {
    expect(addDays("2026-12-28", 7)).toBe("2027-01-04");
    expect(addDays("2027-01-03", -7)).toBe("2026-12-27");
    expect(addDays("2026-12-21", 0)).toBe("2026-12-21");
  });
});

it("SHOULD write the short day in both languages (spec 187)", () => {
  expect(shortDay("2026-12-22", "en-US")).toBe("22 dec");
  expect(shortDay("2026-12-22", "pt-BR")).toBe("22 dez");
});
