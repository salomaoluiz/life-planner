import { RoutineTurnRow } from "@domain/entities/routine/RoutineEntities";

import { computedOwner, loadAfter, nextOwners } from "./changeOwnerUIModel";

function row(dueDate: string, ownerUserId: null | string): RoutineTurnRow {
  return {
    canRequest: false,
    dueDate,
    override: null,
    ownerUserId,
    request: null,
  };
}

it("SHOULD add the weight to the receiver AND take it from the current owner", () => {
  expect(loadAfter(9, 2, "other")).toBe(11);
  expect(loadAfter(9, 2, "current")).toBe(7);
});

it("SHOULD read the computed owner before the override", () => {
  expect(computedOwner(undefined)).toBeNull();
  expect(computedOwner(row("2026-12-25", "u-1"))).toBe("u-1");
  expect(
    computedOwner({
      ...row("2026-12-25", "u-2"),
      override: {
        changedAt: "",
        changedById: null,
        dueDate: "2026-12-25",
        previousUserId: "u-1",
        reason: null,
        source: "DIRECT",
        taskId: "t",
        userId: "u-2",
      },
    }),
  ).toBe("u-1");
});

it("SHOULD list the next dates with an owner", () => {
  const rows = [
    row("2026-12-25", "u-1"),
    row("2026-12-28", "u-2"),
    row("2026-12-29", null),
    row("2026-12-30", "u-3"),
  ];

  expect(nextOwners(rows, "2026-12-25", 2).map((item) => item.dueDate)).toEqual(
    ["2026-12-28", "2026-12-30"],
  );
});
