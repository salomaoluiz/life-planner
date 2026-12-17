import {
  addDays,
  ideaPlanPrefill,
  planDatesProblem,
  planDurationDays,
} from "./planModel";

describe("ideaPlanPrefill (spec 164 FR 14)", () => {
  it("SHOULD suggest the 1st of the when month AND the stored duration", () => {
    expect(
      ideaPlanPrefill(
        { durationDays: 15, whenMonth: 4, whenYear: 2028 },
        "pt-BR",
      ),
    ).toEqual({
      days: 15,
      endDate: "2028-04-15",
      startDate: "2028-04-01",
      whenLabel: "abril de 2028",
    });
    expect(
      ideaPlanPrefill(
        { durationDays: 15, whenMonth: 4, whenYear: 2028 },
        "en-US",
      ),
    ).toEqual({
      days: 15,
      endDate: "2028-04-15",
      startDate: "2028-04-01",
      whenLabel: "April 2028",
    });
  });

  it("SHOULD suggest 7 days without a duration AND nothing without a month", () => {
    expect(
      ideaPlanPrefill(
        { durationDays: null, whenMonth: 12, whenYear: 2027 },
        "en-US",
      ),
    ).toMatchObject({
      days: 7,
      endDate: "2027-12-07",
      startDate: "2027-12-01",
    });
    expect(
      ideaPlanPrefill(
        { durationDays: 15, whenMonth: null, whenYear: 2028 },
        "en-US",
      ),
    ).toBeNull();
    expect(ideaPlanPrefill(undefined, "en-US")).toBeNull();
  });

  it("SHOULD add days across a month AND a year", () => {
    expect(addDays("2027-12-28", 5)).toBe("2028-01-02");
    expect(addDays("2028-02-28", 2)).toBe("2028-03-01");
  });
});

describe("plan dates validation (spec 143 FR 2, 164 FR 14)", () => {
  it("SHOULD require both dates", () => {
    expect(planDatesProblem()).toBe("missing");
    expect(planDatesProblem("2028-04-01")).toBe("missing");
    expect(planDatesProblem(undefined, "2028-04-15")).toBe("missing");
  });

  it("SHOULD refuse an end before the start AND a trip over 366 days", () => {
    expect(planDatesProblem("2028-04-15", "2028-04-01")).toBe("invalid");
    expect(planDatesProblem("2027-01-01", "2028-01-03")).toBe("tooLong");
    expect(planDatesProblem("2028-04-01", "2028-04-15")).toBeNull();
  });

  it("SHOULD count the days including both ends", () => {
    expect(planDurationDays("2028-04-01", "2028-04-15")).toBe(15);
    expect(planDurationDays("2028-04-01", "2028-04-01")).toBe(1);
    expect(planDurationDays("2028-04-15", "2028-04-01")).toBe(0);
    expect(planDurationDays("2028-04-15")).toBe(0);
  });
});
