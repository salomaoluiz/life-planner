import RoutineRefused from "./RoutineRefused";

it("SHOULD carry the API code AND the numbers", () => {
  const error = new RoutineRefused("TASK_LIMIT", { limit: 100 });

  expect(error.routineCode).toBe("TASK_LIMIT");
  expect(error.details).toEqual({ limit: 100 });
  expect(error.name).toBe("RoutineRefused");
});
