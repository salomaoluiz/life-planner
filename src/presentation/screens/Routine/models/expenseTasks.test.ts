import { NO_TASK, taskOptions } from "./expenseTasks";

it("SHOULD offer Routine only first AND the active tasks", () => {
  expect(
    taskOptions(
      [
        { archivedAt: null, id: "t-1", name: "Bath" },
        { archivedAt: "2026-01-01", id: "t-2", name: "Old" },
      ],
      "Routine only",
    ),
  ).toEqual([
    { label: "Routine only", value: NO_TASK },
    { label: "Bath", value: "t-1" },
  ]);
});
