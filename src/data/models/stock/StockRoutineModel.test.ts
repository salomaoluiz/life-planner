import StockRoutineModel from "./StockRoutineModel";

it("SHOULD read the routine tasks of an item with the frequency AND the unit", () => {
  expect(
    StockRoutineModel.toRoutineTasks([
      {
        frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
        quantity: "0.200",
        routineColor: "#C2410C",
        routineId: "r-1",
        routineName: "Mel care",
        taskId: "t-1",
        taskName: "Feed Mel",
        unit: "kilogram",
      },
    ]),
  ).toEqual([
    {
      frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
      quantity: 0.2,
      routineColor: "#C2410C",
      routineId: "r-1",
      routineName: "Mel care",
      taskId: "t-1",
      taskName: "Feed Mel",
      unit: "kilogram",
    },
  ]);
  expect(StockRoutineModel.toRoutineTasks(undefined)).toEqual([]);
});

describe("toMovementRoutine", () => {
  it("SHOULD read the routine of a ROUTINE movement", () => {
    expect(
      StockRoutineModel.toMovementRoutine({
        doneByName: "Ana",
        dueDate: "2026-12-24",
        routineId: "r-1",
        taskId: "t-1",
        taskName: "Feed Mel",
      }),
    ).toEqual({
      deleted: false,
      doneByName: "Ana",
      dueDate: "2026-12-24",
      routineId: "r-1",
      taskId: "t-1",
      taskName: "Feed Mel",
    });
  });

  it("SHOULD keep a former member as a null name", () => {
    expect(
      StockRoutineModel.toMovementRoutine({
        dueDate: "2026-12-24",
        routineId: "r-1",
        taskId: "t-1",
        taskName: "Feed Mel",
      }),
    ).toMatchObject({ deleted: false, doneByName: null });
  });

  it("SHOULD read a deleted task AND leave a movement without routine alone", () => {
    expect(StockRoutineModel.toMovementRoutine({ deleted: true })).toEqual({
      deleted: true,
    });
    expect(StockRoutineModel.toMovementRoutine(undefined)).toBeUndefined();
    expect(StockRoutineModel.toMovementRoutine(null)).toBeUndefined();
    expect(StockRoutineModel.toMovementRoutine({})).toBeUndefined();
  });
});

it("SHOULD read the links an owner change removes", () => {
  expect(
    StockRoutineModel.toLinksRemoved([{ taskId: "t-1", taskName: "Feed Mel" }]),
  ).toEqual([{ taskId: "t-1", taskName: "Feed Mel" }]);
  expect(StockRoutineModel.toLinksRemoved(undefined)).toEqual([]);
});

describe("defaults for a row that lacks fields", () => {
  it("SHOULD fall back to empty text, the unit unit AND the default frequency", () => {
    expect(StockRoutineModel.toLinksRemoved([{}, "x", null])).toEqual([
      { taskId: "", taskName: "" },
    ]);
    expect(StockRoutineModel.toRoutineTasks([{}])).toEqual([
      expect.objectContaining({
        quantity: 0,
        routineColor: "",
        routineId: "",
        routineName: "",
        taskId: "",
        taskName: "",
        unit: "unit",
      }),
    ]);
  });

  it("SHOULD read a movement routine WHEN it is deleted, empty or missing fields", () => {
    expect(StockRoutineModel.toMovementRoutine(null)).toBeUndefined();
    expect(StockRoutineModel.toMovementRoutine("x")).toBeUndefined();
    expect(StockRoutineModel.toMovementRoutine({ deleted: true })).toEqual({
      deleted: true,
    });
    expect(StockRoutineModel.toMovementRoutine({})).toBeUndefined();
    expect(StockRoutineModel.toMovementRoutine({ taskId: "t-1" })).toEqual({
      deleted: false,
      doneByName: null,
      dueDate: "",
      routineId: "",
      taskId: "t-1",
      taskName: "",
    });
  });
});
