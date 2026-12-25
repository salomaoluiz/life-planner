import { routineTaskLink } from "./routineTaskLink";

const input = { routineId: "r-1", taskId: "t-1", today: "2026-12-24" };

it.each(["2026-12-17", "2026-12-24", "2026-12-31"])(
  "SHOULD open Today on %s (inside the 7 day window)",
  (dueDate) => {
    expect(routineTaskLink({ ...input, dueDate })).toEqual({
      params: { date: dueDate, task: "t-1" },
      path: "/routines/today",
    });
  },
);

it.each(["2026-12-16", "2027-01-01"])(
  "SHOULD open the routine detail for %s (outside the window)",
  (dueDate) => {
    expect(routineTaskLink({ ...input, dueDate })).toEqual({
      path: "/routines/detail/r-1",
    });
  },
);
