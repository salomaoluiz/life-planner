import { RoutineRotation } from "@domain/entities/routine/RoutineEntities";

import { ROTATION_TURN_FIXTURES } from "./fixtures";
import {
  routineRotationAnchor,
  routineRotationNextTurns,
  routineRotationStartFor,
  routineRotationTurn,
} from "./routineRotation";
import { ScheduledTask } from "./routineSchedule";

const monWedFri: ScheduledTask = {
  endDate: null,
  frequency: {
    interval: 1,
    kind: "INTERVAL",
    unit: "WEEK",
    weekdays: [1, 3, 5],
  },
  startDate: "2026-12-14",
};
const rotation: RoutineRotation = {
  anchorDate: "2026-12-21",
  anchorPosition: 0,
  memberIds: ["A", "B", "C"],
  unit: "OCCURRENCE",
};

describe("routineRotationTurn", () => {
  ROTATION_TURN_FIXTURES.forEach((fixture) => {
    it(`matches the API fixture: ${fixture.name}`, () => {
      Object.entries(fixture.expected).forEach(([date, userId]) => {
        expect([
          date,
          routineRotationTurn(fixture.task, fixture.rotation, date),
        ]).toEqual([date, userId]);
      });
    });
  });

  it("follows Mon 21 A, Wed 23 B, Fri 25 C, Mon 28 A", () => {
    expect(
      ["2026-12-21", "2026-12-23", "2026-12-25", "2026-12-28"].map((day) =>
        routineRotationTurn(monWedFri, rotation, day),
      ),
    ).toEqual(["A", "B", "C", "A"]);
  });

  it("counts backwards before the anchor with a positive modulo", () => {
    const task = { ...monWedFri, startDate: "2026-10-05" };
    const results = [
      "2026-12-18",
      "2026-12-16",
      "2026-12-14",
      "2026-12-11",
    ].map((day) => routineRotationTurn(task, rotation, day));

    expect(results).toEqual(["C", "B", "A", "C"]);
  });

  it("returns null on a day without a turn and for an empty member list", () => {
    expect(routineRotationTurn(monWedFri, rotation, "2026-12-22")).toBeNull();
    expect(
      routineRotationTurn(
        monWedFri,
        { ...rotation, memberIds: [] },
        "2026-12-21",
      ),
    ).toBeNull();
  });

  it("alternates between the weeks that have occurrences every 2 weeks", () => {
    const task: ScheduledTask = {
      endDate: null,
      frequency: { interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [1] },
      startDate: "2026-12-21",
    };
    const week: RoutineRotation = {
      anchorDate: "2026-12-21",
      anchorPosition: 0,
      memberIds: ["A", "B"],
      unit: "WEEK",
    };

    expect(
      ["2026-12-21", "2027-01-04", "2027-01-18"].map((day) =>
        routineRotationTurn(task, week, day),
      ),
    ).toEqual(["A", "B", "A"]);
  });
});

describe("routineRotationNextTurns", () => {
  it("lists due dates with their person from the given day", () => {
    expect(
      routineRotationNextTurns(monWedFri, rotation, "2026-12-22", 3),
    ).toEqual([
      { date: "2026-12-23", userId: "B" },
      { date: "2026-12-25", userId: "C" },
      { date: "2026-12-28", userId: "A" },
    ]);
  });

  it("is empty for TIMES_PER_WEEK (no fixed days)", () => {
    const task: ScheduledTask = {
      endDate: null,
      frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
      startDate: "2026-12-21",
    };

    expect(routineRotationNextTurns(task, rotation, "2026-12-21", 3)).toEqual(
      [],
    );
  });
});

describe("routineRotationAnchor", () => {
  it("is the first due date on or after max(start, today)", () => {
    expect(routineRotationAnchor(monWedFri, "2026-12-22")).toBe("2026-12-23");
    expect(routineRotationAnchor(monWedFri, "2026-12-23")).toBe("2026-12-23");
    expect(
      routineRotationAnchor(
        { ...monWedFri, startDate: "2027-01-04" },
        "2026-12-22",
      ),
    ).toBe("2027-01-04");
  });

  it("falls back to the start date when nothing is due any more", () => {
    expect(
      routineRotationAnchor(
        { ...monWedFri, endDate: "2026-12-16" },
        "2026-12-22",
      ),
    ).toBe("2026-12-14");
  });

  it("is max(start, today) for TIMES_PER_WEEK", () => {
    const task: ScheduledTask = {
      endDate: null,
      frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
      startDate: "2026-12-14",
    };

    expect(routineRotationAnchor(task, "2026-12-22")).toBe("2026-12-22");
  });
});

describe("routineRotationStartFor", () => {
  const task = { ...monWedFri, rotation };

  it("returns today's person so a pure reorder keeps it", () => {
    expect(routineRotationStartFor(task, "2026-12-23")).toBe("B");
  });

  it("looks at the next due date when the day is not due", () => {
    expect(routineRotationStartFor(task, "2026-12-22")).toBe("B");
  });

  it("is null when nothing is due any more", () => {
    expect(
      routineRotationStartFor({ ...task, endDate: "2026-12-16" }, "2026-12-22"),
    ).toBeNull();
  });
});

describe("periods of a task without a daily pattern", () => {
  const anchored: RoutineRotation = {
    anchorDate: "2026-12-21",
    anchorPosition: 1,
    memberIds: ["A", "B", "C"],
    unit: "WEEK",
  };

  it("SHOULD count no period WHEN a one-off task is not due before its day", () => {
    const once: ScheduledTask = {
      endDate: null,
      frequency: { kind: "ONCE" },
      startDate: "2026-12-30",
    };

    expect(routineRotationTurn(once, anchored, "2026-12-30")).toBe("B");
  });

  it("SHOULD scan the periods WHEN the unit is a year", () => {
    const yearly: ScheduledTask = {
      endDate: null,
      frequency: { interval: 1, kind: "INTERVAL", unit: "YEAR" },
      startDate: "2026-12-30",
    };

    expect(routineRotationTurn(yearly, anchored, "2026-12-30")).toBe("B");
  });
});
