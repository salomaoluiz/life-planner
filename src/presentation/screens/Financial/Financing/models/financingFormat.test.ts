import {
  amountHint,
  currentStatus,
  dateText,
  financingDetailPath,
  fixedRecordText,
  formatMoney,
  formatRate,
  monthText,
  nextMonth,
  parseRate,
  rateUnitKey,
  sacComparisonText,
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

describe("spec 171 texts", () => {
  const preview = {
    amortizationFirst: 142130,
    amortizationNextToLast: 288297,
    belowMinimum: false,
    equivalentRate: 10.5,
    firstInstallment: 300000,
    installmentAmount: 300000,
    installments: 87,
    interestTotal: 7267592,
    lastInstallment: 77102,
    lastMonth: "2034-03",
    minimumInstallment: 157871,
    monthlyAmortization: 142130,
    monthlyRate: 0.8355,
    rows: [],
    sacComparison: { firstInstallment: 363042, interestTotal: 6000000 },
    termKind: "FIXED_INSTALLMENT" as const,
  };

  it("SHOULD describe the amortization range under the amount field", () => {
    const hint = amountHint(preview, "en-US");

    expect(hint.key).toBe("financial.financing.term.amountHint");
    expect(hint.params).toMatchObject({ count: 87 });
    expect(String(hint.params.first)).toContain("1,421.30");
    expect(String(hint.params.last)).toContain("2,882.97");
  });

  it("SHOULD compare with the SAC over the same months OR say nothing for SAC", () => {
    const text = sacComparisonText(preview, "en-US");

    expect(text?.key).toBe("financial.financing.form.sacComparison");
    expect(String(text?.params.diff)).toContain("12,675.92");
    expect(String(text?.params.first)).toContain("3,630.42");
    expect(
      sacComparisonText({ ...preview, sacComparison: null }, "en-US"),
    ).toBeUndefined();
  });

  it("SHOULD find the month after another, across the year", () => {
    expect(nextMonth("2027-01")).toBe("2027-02");
    expect(nextMonth("2027-12")).toBe("2028-01");
  });

  describe("fixedRecordText", () => {
    const next = {
      amortization: 142130,
      balanceAfter: 17707870,
      fees: 8730,
      installment: 300000,
      interest: 149140,
      month: "2027-01",
      number: 1,
    };
    const simulation = {
      balance: 17657870,
      installmentAmount: null,
      installments: 86,
      interestSaved: 0,
      lastMonth: "2034-02",
      nextInstallment: 300000,
    };
    const params = {
      languageTag: "en-US",
      monthlyRate: 0.8355,
      next,
      simulation,
    };

    it("SHOULD say nothing for an empty OR exact amount", () => {
      expect(fixedRecordText({ ...params, amountCents: 0 })).toBeUndefined();
      expect(
        fixedRecordText({ ...params, amountCents: 300000 }),
      ).toBeUndefined();
    });

    it("SHOULD explain a lower amount: the amortization of the month falls", () => {
      const text = fixedRecordText({ ...params, amountCents: 250000 });

      expect(text?.key).toBe("financial.financing.panel.shortFixed");
      expect(String(text?.params.amortization)).toContain("921.30");
      expect(String(text?.params.amount)).toContain("500.00");
    });

    it("SHOULD explain a higher amount: the next amortization rises AND the months shrink", () => {
      const text = fixedRecordText({ ...params, amountCents: 350000 });

      expect(text?.key).toBe("financial.financing.panel.extraFixed");
      expect(text?.params).toMatchObject({ count: 86 });
      expect(String(text?.params.amount)).toContain("500.00");
    });

    it("SHOULD use the amortization the API sends AND wait for the simulation", () => {
      const sent = fixedRecordText({
        ...params,
        amountCents: 350000,
        simulation: { ...simulation, nextAmortization: 143736 },
      });

      expect(String(sent?.params.amortization)).toContain("1,437.36");
      expect(
        fixedRecordText({
          ...params,
          amountCents: 350000,
          simulation: undefined,
        }),
      ).toBeUndefined();
    });
  });
});
