import {
  emptyToNull,
  normalizeRoutineInput,
  normalizeTaskInput,
} from "./routineInput";

describe("normalizeTaskInput", () => {
  const base = {
    frequency: { kind: "ONCE" as const },
    name: "  Trash  ",
    startDate: "2026-12-28",
    time: { kind: "ANY" as const },
  };

  it("SHOULD trim the name, clear an empty note AND drop the end date of a one-time task", () => {
    expect(
      normalizeTaskInput({ ...base, endDate: "2027-01-01", notes: "  " }),
    ).toMatchObject({ endDate: null, name: "Trash", notes: null });
  });

  it("SHOULD collapse seven weekdays every week into every day", () => {
    expect(
      normalizeTaskInput({
        ...base,
        frequency: {
          interval: 1,
          kind: "INTERVAL",
          unit: "WEEK",
          weekdays: [1, 2, 3, 4, 5, 6, 7],
        },
      }).frequency,
    ).toEqual({ interval: 1, kind: "INTERVAL", unit: "DAY" });
  });

  it("SHOULD leave an untouched partial update alone", () => {
    expect(normalizeTaskInput({ archived: true })).toEqual({ archived: true });
  });
});

describe("normalizeRoutineInput", () => {
  it("SHOULD trim the name AND turn an empty description into null", () => {
    expect(
      normalizeRoutineInput({ description: "  ", name: " House " }),
    ).toEqual({ description: null, name: "House" });
  });

  it("SHOULD keep fields that were not sent undefined", () => {
    expect(normalizeRoutineInput({ name: "x" })).toEqual({
      name: "x",
    });
  });
});

describe("emptyToNull", () => {
  it("SHOULD trim AND map blank to null", () => {
    expect(emptyToNull(undefined)).toBeNull();
    expect(emptyToNull(" a ")).toBe("a");
  });
});
