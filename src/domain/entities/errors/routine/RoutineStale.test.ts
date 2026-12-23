import RoutineStale from "./RoutineStale";

describe("RoutineStale", () => {
  it("SHOULD carry the code and be a named error", () => {
    const error = new RoutineStale();

    expect(error.routineCode).toBe("TASK_ASSIGNEES_CHANGED");
    expect(error.name).toBe("RoutineStale");
  });
});
