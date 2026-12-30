import { routineOwnerKey, routineOwnerOn } from "./routineOccurrenceOwner";
import { OWNER_CASES } from "./routineOwnerFixtures";

describe("routineOwnerOn", () => {
  OWNER_CASES.forEach((fixture) => {
    it(`matches the API fixture: ${fixture.name}`, () => {
      const overrides = new Map(
        Object.entries(fixture.overrides).map(([date, userId]) => [
          routineOwnerKey(fixture.task.id, date),
          { userId },
        ]),
      );

      Object.entries(fixture.expected).forEach(([date, userId]) => {
        expect([
          date,
          routineOwnerOn(fixture.task, fixture.rotation, overrides, date),
        ]).toEqual([date, userId]);
      });
    });
  });

  it("has no owner on a rotation task without a rotation", () => {
    const task = OWNER_CASES[0].task;

    expect(routineOwnerOn(task, null, new Map(), "2026-12-21")).toBeNull();
  });
});
