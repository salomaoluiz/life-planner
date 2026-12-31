import RoutineExpenseModel from "./RoutineExpenseModel";

describe("toCandidate defaults", () => {
  it("SHOULD fall back to defaults WHEN the optional fields are missing or malformed", () => {
    const result = RoutineExpenseModel.toCandidate({
      currentRoutine: { id: "r-1" },
      frequency: {},
      groupId: "g-1",
      installmentCount: "3",
      payer: { id: "u-1" },
    });

    expect(result).toEqual({
      currency: "BRL",
      currentRoutine: { id: "r-1", name: "" },
      date: "",
      description: "",
      frequency: { interval: 1, unit: "" },
      groupId: "g-1",
      groupType: "SINGLE",
      kind: "EXPENSE",
      payer: { id: "u-1", name: "" },
      projected: false,
      value: 0,
    });
  });
});

describe("toItem defaults", () => {
  it("SHOULD fall back to defaults WHEN the nested fields are missing", () => {
    const result = RoutineExpenseModel.toItem({
      groupId: "g-1",
      id: "r-1",
      installment: {},
      occurrence: {},
    });

    expect(result).toEqual({
      approx: false,
      canOpen: false,
      canRemove: false,
      currency: "BRL",
      date: "",
      description: "",
      groupId: "g-1",
      groupType: "SINGLE",
      id: "r-1",
      installment: { count: 0, number: 0 },
      kind: "EXPENSE",
      occurrence: { number: 0 },
      personal: false,
      planned: false,
      value: 0,
    });
  });
});

describe("toPage lookups", () => {
  it("SHOULD default the category and task fields WHEN the lookups are partial", () => {
    const result = RoutineExpenseModel.toPage({
      lookups: {
        categories: [{ id: "c-1", path: "not-a-list" }, "junk", null],
        tasks: [{ id: "t-1" }],
      },
    });

    expect(result.categories).toEqual({
      "c-1": { color: "", icon: "", name: "", path: [] },
    });
    expect(result.tasks).toEqual({ "t-1": "" });
  });
});

describe("toSummary defaults", () => {
  it("SHOULD zero every figure WHEN the summary blocks are missing", () => {
    expect(RoutineExpenseModel.toSummary({})).toEqual({
      last12: {
        approx: false,
        average: 0,
        byMonth: [],
        byTask: [],
        missingRate: 0,
        total: 0,
      },
      month: {
        approx: false,
        count: 0,
        missingRate: 0,
        month: "",
        total: 0,
      },
      stock: {
        approx: false,
        last12: 0,
        missingRate: 0,
        month: 0,
        noValueCount: 0,
      },
    });
  });

  it("SHOULD default the month and task rows WHEN their fields are missing", () => {
    const result = RoutineExpenseModel.toSummary({
      last12: { byMonth: [{}], byTask: [{}] },
    });

    expect(result.last12.byMonth).toEqual([{ month: "", total: 0 }]);
    expect(result.last12.byTask).toEqual([{ taskId: null, total: 0 }]);
  });
});
