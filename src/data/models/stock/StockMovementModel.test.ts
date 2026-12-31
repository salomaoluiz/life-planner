import StockMovementModel from "./StockMovementModel";

const row = {
  createdAt: "2026-12-24T10:00:00.000Z",
  id: "m-1",
  lotId: "l-1",
  quantity: -0.2,
  type: "CONSUME",
};

it("SHOULD read a ROUTINE movement with its routine", () => {
  const movement = StockMovementModel.fromJSON({
    ...row,
    reason: "ROUTINE",
    routine: {
      doneByName: "Ana",
      dueDate: "2026-12-24",
      routineId: "r-1",
      taskId: "t-1",
      taskName: "Feed Mel",
    },
  });

  expect(movement.reason).toBe("ROUTINE");
  expect(movement.routine).toMatchObject({
    deleted: false,
    taskName: "Feed Mel",
  });
});

it("SHOULD read a ROUTINE movement whose task was deleted", () => {
  expect(
    StockMovementModel.fromJSON({
      ...row,
      reason: "ROUTINE",
      routine: { deleted: true },
    }).routine,
  ).toEqual({ deleted: true });
});

it("SHOULD leave the routine undefined on any other movement", () => {
  expect(StockMovementModel.fromJSON(row).routine).toBeUndefined();
});
