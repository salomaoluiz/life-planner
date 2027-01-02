import RoutineGoalModel from "./RoutineGoalModel";

const day = {
  canLog: true,
  dueDate: "2026-12-24",
  entryCount: 3,
  goal: 8,
  lastLoggedAt: "2026-12-24T16:05:00.000Z",
  state: "IN_PROGRESS",
  taskId: "t-1",
  total: 5,
  unit: "GLASSES",
};

describe("toTaskGoal", () => {
  it("SHOULD keep the label only for CUSTOM", () => {
    expect(
      RoutineGoalModel.toTaskGoal({
        amount: 8,
        step: 1,
        unit: "GLASSES",
        unitLabel: "x",
      }),
    ).toEqual({ amount: 8, step: 1, unit: "GLASSES" });
    expect(
      RoutineGoalModel.toTaskGoal({
        amount: 3,
        step: 1,
        unit: "CUSTOM",
        unitLabel: "laps",
      }),
    ).toEqual({ amount: 3, step: 1, unit: "CUSTOM", unitLabel: "laps" });
  });

  it("SHOULD read an unknown unit as CUSTOM with a label AND drop it without", () => {
    expect(
      RoutineGoalModel.toTaskGoal({
        amount: 3,
        step: 1,
        unit: "FUTURE",
        unitLabel: "laps",
      }),
    ).toMatchObject({ unit: "CUSTOM", unitLabel: "laps" });
    expect(
      RoutineGoalModel.toTaskGoal({ amount: 3, step: 1, unit: "FUTURE" }),
    ).toBeUndefined();
    expect(
      RoutineGoalModel.toTaskGoal({ amount: 3, step: 1, unit: "CUSTOM" }),
    ).toBeUndefined();
  });

  it("SHOULD drop a malformed goal AND default the step to 1", () => {
    expect(RoutineGoalModel.toTaskGoal(undefined)).toBeUndefined();
    expect(
      RoutineGoalModel.toTaskGoal({ amount: "8", unit: "GLASSES" }),
    ).toBeUndefined();
    expect(RoutineGoalModel.toTaskGoal({ amount: 8, unit: "GLASSES" })).toEqual(
      { amount: 8, step: 1, unit: "GLASSES" },
    );
  });
});

describe("toOccurrenceGoal", () => {
  it("SHOULD read the goal, the total AND the last log", () => {
    expect(
      RoutineGoalModel.toOccurrenceGoal({
        goal: 8,
        lastLoggedAt: "2026-12-24T16:05:00.000Z",
        step: 1,
        total: 5,
        unit: "GLASSES",
      }),
    ).toEqual({
      goal: 8,
      lastLoggedAt: "2026-12-24T16:05:00.000Z",
      step: 1,
      total: 5,
      unit: "GLASSES",
    });
  });

  it("SHOULD be undefined when absent", () => {
    expect(RoutineGoalModel.toOccurrenceGoal(undefined)).toBeUndefined();
  });
});

describe("toDay AND toDayView", () => {
  it("SHOULD read the day, its entries AND the allowed dates", () => {
    const view = RoutineGoalModel.toDayView({
      allowedDates: ["2026-12-24", "2026-12-23"],
      day,
      entries: [
        { amount: 2, id: "e-1", loggedAt: "2026-12-24T11:00:00.000Z" },
        { amount: "x", id: "e-2" },
      ],
    });

    expect(view?.day).toMatchObject({
      goal: 8,
      state: "IN_PROGRESS",
      total: 5,
    });
    expect(view?.allowedDates).toEqual(["2026-12-24", "2026-12-23"]);
    expect(view?.entries).toEqual([
      { amount: 2, id: "e-1", loggedAt: "2026-12-24T11:00:00.000Z" },
    ]);
  });

  it("SHOULD read an unknown state as in progress AND drop a day without goal", () => {
    expect(RoutineGoalModel.toDay({ ...day, state: "X" })?.state).toBe(
      "IN_PROGRESS",
    );
    expect(RoutineGoalModel.toDay({ dueDate: "2026-12-24" })).toBeNull();
    expect(RoutineGoalModel.toDayView({ day: {} })).toBeNull();
  });
});

describe("toSeries", () => {
  it("SHOULD read the days, the average AND the current goal", () => {
    expect(
      RoutineGoalModel.toSeries({
        average: 7.1,
        currentGoal: 8,
        days: [
          { date: "2026-12-23", goal: 8, total: 6 },
          { date: "2026-12-22", skipped: true },
          { nope: true },
        ],
      }),
    ).toEqual({
      average: 7.1,
      currentGoal: 8,
      days: [
        { date: "2026-12-23", goal: 8, total: 6 },
        { date: "2026-12-22", skipped: true },
      ],
    });
  });

  it("SHOULD be undefined without days", () => {
    expect(RoutineGoalModel.toSeries(null)).toBeUndefined();
  });
});
