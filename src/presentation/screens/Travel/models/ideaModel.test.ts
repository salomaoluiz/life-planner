import {
  deriveIdeaEstimate,
  formatIdeaWhen,
  formatWholeReais,
  halfUpDivide,
  ideaDestinationsLine,
  ideaEstimateDisplay,
  ideaEstimateHint,
  ideaMonthName,
  parseIdeaDuration,
} from "./ideaModel";

describe("deriveIdeaEstimate (spec 164 FR 6)", () => {
  it("SHOULD derive total, per person AND per day for a TOTAL estimate", () => {
    expect(
      deriveIdeaEstimate({
        amount: 3800000,
        durationDays: 15,
        mode: "TOTAL" as never,
        travelerCount: 2,
      }),
    ).toEqual({
      amount: 3800000,
      mode: "TOTAL",
      perDay: 253333,
      perPerson: 1900000,
      total: 3800000,
    });
  });

  it("SHOULD multiply by the travelers for a PER_PERSON estimate AND round half-up", () => {
    expect(
      deriveIdeaEstimate({
        amount: 900000,
        durationDays: 10,
        mode: "PER_PERSON" as never,
        travelerCount: 3,
      }),
    ).toEqual({
      amount: 900000,
      mode: "PER_PERSON",
      perDay: 270000,
      perPerson: 900000,
      total: 2700000,
    });
    expect(halfUpDivide(10, 3)).toBe(3);
    expect(halfUpDivide(11, 3)).toBe(4);
    expect(halfUpDivide(10, 0)).toBe(0);
  });

  it("SHOULD omit per day without a duration, treat zero travelers as one AND refuse no amount", () => {
    expect(
      deriveIdeaEstimate({
        amount: 1000,
        durationDays: null,
        mode: "TOTAL" as never,
        travelerCount: 0,
      }),
    ).toEqual({
      amount: 1000,
      mode: "TOTAL",
      perPerson: 1000,
      total: 1000,
    });
    expect(
      deriveIdeaEstimate({
        amount: 0,
        durationDays: 5,
        mode: "TOTAL" as never,
        travelerCount: 2,
      }),
    ).toBeNull();
  });
});

describe("formatIdeaWhen (spec 164 FR 3, 9, 12)", () => {
  it("SHOULD format the month and year in both languages AND a year alone", () => {
    expect(
      formatIdeaWhen({ whenMonth: 4, whenYear: 2028 }, "pt-BR", "2026-12-17"),
    ).toEqual({ noForecast: false, passed: false, text: "abr/2028" });
    expect(
      formatIdeaWhen({ whenMonth: 4, whenYear: 2028 }, "en-US", "2026-12-17"),
    ).toEqual({ noForecast: false, passed: false, text: "Apr/2028" });
    expect(
      formatIdeaWhen(
        { whenMonth: null, whenYear: 2027 },
        "en-US",
        "2026-12-17",
      ),
    ).toEqual({ noForecast: false, passed: false, text: "2027" });
  });

  it("SHOULD flag a past when AND say no forecast without a year", () => {
    expect(
      formatIdeaWhen({ whenMonth: 1, whenYear: 2028 }, "en-US", "2028-02-01")
        .passed,
    ).toBe(true);
    expect(
      formatIdeaWhen({ whenMonth: null, whenYear: 2025 }, "en-US", "2026-12-17")
        .passed,
    ).toBe(true);
    expect(
      formatIdeaWhen({ whenMonth: 12, whenYear: 2026 }, "en-US", "2026-12-17")
        .passed,
    ).toBe(false);
    expect(
      formatIdeaWhen({ whenMonth: null, whenYear: 2026 }, "en-US", "2026-12-17")
        .passed,
    ).toBe(false);
    expect(formatIdeaWhen(undefined, "en-US", "2026-12-17")).toEqual({
      noForecast: true,
      passed: false,
      text: "",
    });
  });
});

describe("formatting helpers (spec 164 section 8)", () => {
  it("SHOULD show the estimate in whole reais in both languages", () => {
    expect(formatWholeReais(3800000, "pt-BR")).toBe("R$ 38.000");
    expect(formatWholeReais(253333, "pt-BR")).toBe("R$ 2.533");
    expect(formatWholeReais(3800000, "en-US")).toBe("R$ 38,000");
  });

  it("SHOULD join the idea destinations with arrows AND the country of the last one", () => {
    expect(
      ideaDestinationsLine(
        {
          destinations: [
            { countryCode: "JP", name: "Tokyo" },
            { countryCode: "JP", name: "Kyoto" },
          ],
        },
        "en-US",
      ),
    ).toBe("Tokyo → Kyoto, Japan");
    expect(ideaDestinationsLine({ destinations: [] }, "en-US")).toBe("");
  });

  it("SHOULD format the estimate for cards AND the live form hint", () => {
    const estimate = deriveIdeaEstimate({
      amount: 900000,
      durationDays: 10,
      mode: "PER_PERSON" as never,
      travelerCount: 3,
    });
    const display = ideaEstimateDisplay(estimate, "pt-BR");

    expect(display).toEqual({
      isPerPerson: true,
      perDayText: "R$ 2.700",
      perPersonText: "R$ 9.000",
      totalText: "R$ 27.000",
    });
    expect(ideaEstimateDisplay(null, "pt-BR")).toBeNull();
    expect(
      ideaEstimateDisplay(
        deriveIdeaEstimate({
          amount: 1000,
          durationDays: null,
          mode: "TOTAL" as never,
          travelerCount: 1,
        }),
        "en-US",
      ),
    ).toEqual({
      isPerPerson: false,
      perPersonText: "R$ 10",
      totalText: "R$ 10",
    });
    expect(ideaEstimateHint(estimate, 3, 10, "pt-BR")).toEqual({
      amountText: "R$ 9.000",
      days: 10,
      isPerPerson: true,
      perDayText: "R$ 2.700",
      perPersonText: "R$ 9.000",
      totalText: "R$ 27.000",
      travelerCount: 3,
    });
    expect(ideaEstimateHint(null, 3, 10, "pt-BR")).toBeNull();
  });

  it("SHOULD name the months AND parse the duration field", () => {
    expect(ideaMonthName(4, "pt-BR")).toBe("Abril");
    expect(ideaMonthName(4, "en-US")).toBe("April");
    expect(parseIdeaDuration(" 15 ")).toBe(15);
    expect(parseIdeaDuration("")).toBeNull();
    expect(parseIdeaDuration("0")).toBeNull();
    expect(parseIdeaDuration("367")).toBeNull();
    expect(parseIdeaDuration("1a")).toBeNull();
  });
});
