import {
  amountDifference,
  computeLocalValue,
  effectiveRate,
  normalizeRate,
  rateText,
  trimRate,
} from "./localAmount";

describe("normalizeRate", () => {
  it.each([
    ["6,1234", "6.1234"],
    ["6.1234", "6.1234"],
    [" 100000 ", "100000"],
    ["0.000001", "0.000001"],
  ])("SHOULD accept %s", (text, expected) => {
    expect(normalizeRate(text)).toBe(expected);
  });

  it.each(["", "0", "abc", "100000.1", "1.1234567", "-2", "1,2,3"])(
    "SHOULD refuse %j",
    (text) => {
      expect(normalizeRate(text)).toBeUndefined();
    },
  );
});

describe("computeLocalValue (spec 145 rule 10)", () => {
  it("SHOULD round half up in BRL cents: EUR 38.50 at 6.1234 = R$ 235.75", () => {
    expect(computeLocalValue(3850, "6.1234", "EUR")).toBe(23575);
  });

  it("SHOULD round an exact half up", () => {
    expect(computeLocalValue(1, "0.5", "EUR")).toBe(1);
    expect(computeLocalValue(1, "0.4", "EUR")).toBe(0);
  });

  it("SHOULD treat JPY and CLP as whole units", () => {
    expect(computeLocalValue(1500, "0.035", "JPY")).toBe(5250);
  });
});

describe("rate text", () => {
  it("SHOULD trim the zeros of the API rate and pick the separator by language", () => {
    expect(trimRate("6.123400")).toBe("6.1234");
    expect(trimRate("6.000000")).toBe("6");
    expect(trimRate("6")).toBe("6");
    expect(rateText("6.123400", "pt-BR")).toBe("6,1234");
    expect(rateText("6.123400", "en-US")).toBe("6.1234");
  });
});

describe("confirm amount maths (spec 145 rule 18)", () => {
  it("SHOULD report the difference in cents and percent", () => {
    expect(amountDifference(23575, 24810)).toEqual({
      cents: 1235,
      percent: 5.2,
    });
    expect(amountDifference(0, 100)).toEqual({ cents: 100, percent: 0 });
  });

  it("SHOULD give the effective rate per unit of the original currency", () => {
    expect(effectiveRate(24810, 3850, "EUR")).toBe("6.4442");
    expect(effectiveRate(5250, 1500, "JPY")).toBe("0.0350");
  });
});
