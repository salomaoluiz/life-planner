import {
  currentStatus,
  dateText,
  financingDetailPath,
  formatMoney,
  formatRate,
  monthText,
  parseRate,
  rateUnitKey,
  shortMonthText,
} from "./financingFormat";

const current = {
  amortization: 1,
  fees: 0,
  inboxItemId: null,
  installment: 2,
  interest: 1,
  month: "2027-01",
};

describe("currentStatus", () => {
  it.each([
    ["RECORDED", "financial.financing.status.recorded", "income"],
    ["OVERDUE", "financial.financing.status.overdue", "expense"],
    ["DISCARDED", "financial.financing.status.discarded", "neutral"],
    ["OPEN", "financial.financing.status.toRecord", "warning"],
  ] as const)("SHOULD map %s to its pill", (state, labelKey, tone) => {
    expect(currentStatus({ ...current, state })).toEqual({ labelKey, tone });
  });

  it("SHOULD answer nothing WHEN there is no current month", () => {
    expect(currentStatus(null)).toBeUndefined();
  });
});

describe("formatters", () => {
  it("SHOULD format money, rates, months AND dates in the locale", () => {
    expect(formatMoney(307870, "pt-BR")).toContain("3.078,70");
    expect(formatRate(0.8355, "pt-BR")).toBe("0,8355");
    expect(formatRate(10.5, "en-US")).toBe("10.5");
    expect(monthText("2027-01", "pt-BR")).toBe("janeiro");
    expect(monthText("2027-01", "pt-BR", true)).toContain("2027");
    expect(shortMonthText("2036-11", "pt-BR")).toContain("2036");
    expect(dateText("2027-01-05", "pt-BR")).toBe("05/01/2027");
  });

  it("SHOULD build the detail path AND the rate unit key", () => {
    expect(financingDetailPath("f1")).toBe("/financial/financing/detail/f1");
    expect(rateUnitKey("MONTH")).toBe("financial.financing.rate.perMonth");
    expect(rateUnitKey("YEAR")).toBe("financial.financing.rate.perYear");
  });
});

describe("parseRate", () => {
  it.each([
    ["10,5", 10.5],
    ["10.5", 10.5],
    [" 0,8355 ", 0.8355],
    ["0", 0],
  ])("SHOULD read %p as %p", (text, expected) => {
    expect(parseRate(text)).toBe(expected);
  });

  it.each(["", "abc", "1,2,3", "-1"])("SHOULD refuse %p", (text) => {
    expect(parseRate(text)).toBeNaN();
  });
});
