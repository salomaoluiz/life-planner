import {
  isMonthAllowed,
  monthOfDate,
  monthOptions,
  shiftMonth,
} from "./expenseMonths";

describe("monthOptions", () => {
  it("SHOULD list the current month first AND 24 back across the year boundary", () => {
    const options = monthOptions("2026-01");

    expect(options).toHaveLength(25);
    expect(options[0]).toBe("2026-01");
    expect(options[1]).toBe("2025-12");
    expect(options[13]).toBe("2024-12");
    expect(options[24]).toBe("2024-01");
  });

  it("SHOULD honor a smaller count", () => {
    expect(monthOptions("2026-12", 2)).toEqual(["2026-12", "2026-11"]);
  });
});

describe("isMonthAllowed", () => {
  it.each([
    ["2026-12", "2026-12", true],
    ["2024-12", "2026-12", true],
    ["2024-11", "2026-12", false],
    ["2027-01", "2026-12", false],
    ["2026-13", "2026-12", false],
    ["abc", "2026-12", false],
  ])("SHOULD answer %s against %s as %s", (month, current, expected) => {
    expect(isMonthAllowed(month, current)).toBe(expected);
  });

  it("SHOULD allow 24 back AND refuse 25 back", () => {
    expect(isMonthAllowed("2024-01", "2026-01")).toBe(true);
    expect(isMonthAllowed("2023-12", "2026-01")).toBe(false);
  });
});

it("SHOULD read the month of a date", () => {
  expect(monthOfDate("2026-12-03")).toBe("2026-12");
});

it.each([
  ["2026-01", -1, "2025-12"],
  ["2026-12", 1, "2027-01"],
  ["2026-06", 0, "2026-06"],
  ["2026-03", -15, "2024-12"],
])("SHOULD shift %s by %i to %s", (month, delta, expected) => {
  expect(shiftMonth(month, delta)).toBe(expected);
});
