import { routineGoalDayState } from "./routineGoalDayState";

const base = {
  dueDate: "2026-12-24",
  goal: 8,
  skipped: false,
  today: "2026-12-24",
};

it("SHOULD let a skip win over a reached goal", () => {
  expect(routineGoalDayState({ ...base, skipped: true, total: 8 })).toBe(
    "SKIPPED",
  );
});

it("SHOULD be DONE at the goal OR with a done mark", () => {
  expect(routineGoalDayState({ ...base, total: 8 })).toBe("DONE");
  expect(routineGoalDayState({ ...base, done: true, total: 2 })).toBe("DONE");
});

it("SHOULD be IN_PROGRESS today AND later below the goal", () => {
  expect(routineGoalDayState({ ...base, total: 3 })).toBe("IN_PROGRESS");
  expect(
    routineGoalDayState({ ...base, dueDate: "2026-12-25", total: 0 }),
  ).toBe("IN_PROGRESS");
});

it("SHOULD be PARTIAL with entries AND EMPTY without, on a past day", () => {
  const past = { ...base, dueDate: "2026-12-23" };

  expect(routineGoalDayState({ ...past, total: 5 })).toBe("PARTIAL");
  expect(routineGoalDayState({ ...past, total: 0 })).toBe("EMPTY");
});
