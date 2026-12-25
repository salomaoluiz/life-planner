import { RoutineHistoryDay } from "@domain/entities/routine/RoutineEntities";

import { lookOf, shortKeyOf, titleKeyOf } from "./historyLooks";

function day(patch: Partial<RoutineHistoryDay>): RoutineHistoryDay {
  return {
    actions: [],
    date: "2026-12-21",
    daysEarly: 0,
    daysLate: null,
    kind: "DUE",
    mark: null,
    ownerUserId: null,
    reason: null,
    state: "PENDING",
    ...patch,
  };
}

it.each([
  [{ state: "DONE" }, "done"],
  [{ daysEarly: 1, state: "DONE" }, "ahead"],
  [{ state: "SKIPPED" }, "skipped"],
  [{ state: "MISSED" }, "missed"],
  [{ state: "OVERDUE" }, "overdue"],
  [{ state: "PENDING" }, "planned"],
  [{ kind: "OFF_SCHEDULE", state: "DONE" }, "off"],
] as const)("SHOULD map %j to the look %s", (patch, look) => {
  expect(lookOf(day(patch))).toBe(look);
});

it("SHOULD look like a day that is not due WHEN there is no entry", () => {
  expect(lookOf(undefined)).toBe("none");
});

it("SHOULD name a short label only for the states that have one", () => {
  expect(shortKeyOf("done")).toBe("routines.history.day.cell.done");
  expect(shortKeyOf("off")).toBeNull();
  expect(shortKeyOf("none")).toBeNull();
});

it("SHOULD title an off schedule day AND a not due one the same", () => {
  expect(titleKeyOf("ahead")).toBe("AHEAD");
  expect(titleKeyOf("off")).toBe("OFF");
  expect(titleKeyOf("none")).toBe("OFF");
});
