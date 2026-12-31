import { RoutineOccurrence } from "@domain/entities/routine/RoutineEntities";

import { OCCURRENCE_STATE_FIXTURES } from "./fixtures";
import {
  routineClockIn,
  routineEffectiveState,
  routineOccurrencePeriod,
  routineOccurrenceState,
} from "./routineOccurrence";

describe("routineOccurrenceState (parity table with the API)", () => {
  it.each(OCCURRENCE_STATE_FIXTURES)("SHOULD $name", (fixture) => {
    expect(
      routineOccurrenceState({
        clock: { minutes: fixture.minutes, today: fixture.today },
        dueDate: fixture.dueDate,
        mark: fixture.mark ? { status: fixture.mark } : null,
        time: fixture.time,
      }),
    ).toBe(fixture.expected);
  });
});

describe("routineOccurrencePeriod", () => {
  it.each([
    [{ kind: "ANY" }, "ANY"],
    [{ kind: "PERIOD", period: "EVENING" }, "EVENING"],
    [{ kind: "EXACT", time: "11:59" }, "MORNING"],
    [{ kind: "EXACT", time: "12:00" }, "AFTERNOON"],
    [{ kind: "EXACT", time: "17:59" }, "AFTERNOON"],
    [{ kind: "EXACT", time: "18:00" }, "EVENING"],
  ] as const)("SHOULD place %j in %s", (time, expected) => {
    expect(routineOccurrencePeriod(time)).toBe(expected);
  });
});

describe("routineClockIn", () => {
  const instant = new Date("2026-12-21T23:30:00Z");

  it("SHOULD follow the time zone of the user (Tokyo is already tomorrow)", () => {
    expect(routineClockIn("Asia/Tokyo", instant)).toEqual({
      minutes: 8 * 60 + 30,
      today: "2026-12-22",
    });
  });

  it("SHOULD follow Los Angeles, behind UTC", () => {
    expect(routineClockIn("America/Los_Angeles", instant)).toEqual({
      minutes: 15 * 60 + 30,
      today: "2026-12-21",
    });
  });

  it("SHOULD fall back to the device zone for an unknown or missing zone", () => {
    expect(routineClockIn("Not/AZone", instant).minutes).toBeGreaterThanOrEqual(
      0,
    );
    expect(routineClockIn(undefined, instant).today).toMatch(
      /^\d{4}-\d\d-\d\d$/,
    );
  });

  it("SHOULD read midnight as 00:00, not 24:00", () => {
    expect(
      routineClockIn("UTC", new Date("2026-12-22T00:05:00Z")).minutes,
    ).toBe(5);
  });
});

describe("routineEffectiveState", () => {
  const clock = { minutes: 13 * 60, today: "2026-12-21" };
  const weekly: RoutineOccurrence = {
    canRequest: false,
    dueDate: "2026-12-20",
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: null,
    request: null,
    roomId: null,
    routineId: "r-1",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: [],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "TIMES_PER_WEEK",
      name: "Run",
      rotationNext: null,
      rotationUnit: null,
      time: { kind: "ANY" },
      weight: 2,
    },
    taskId: "t-1",
    turnUserId: null,
    week: { done: 0, target: 2 },
  };

  it("SHOULD keep an unmarked TIMES_PER_WEEK pending on a past day", () => {
    expect(routineEffectiveState(weekly, clock)).toBe("PENDING");
  });

  it("SHOULD make an unmarked TIMES_PER_WEEK late only on today after its time", () => {
    expect(
      routineEffectiveState(
        {
          ...weekly,
          dueDate: "2026-12-21",
          task: { ...weekly.task, time: { kind: "EXACT", time: "08:00" } },
        },
        clock,
      ),
    ).toBe("OVERDUE");
  });

  it("SHOULD make a past unmarked interval occurrence overdue", () => {
    expect(routineEffectiveState({ ...weekly, week: null }, clock)).toBe(
      "OVERDUE",
    );
  });

  it("SHOULD flip to MISSED WHEN the missed day arrived AND not before (spec 179)", () => {
    const daily: RoutineOccurrence = {
      ...weekly,
      missedOn: "2026-12-21",
      task: { ...weekly.task, frequencyKind: "INTERVAL" },
      week: null,
    };

    expect(routineEffectiveState(daily, clock)).toBe("MISSED");
    expect(
      routineEffectiveState({ ...daily, missedOn: "2026-12-22" }, clock),
    ).toBe("OVERDUE");
  });

  it("SHOULD keep ONCE overdue forever AND today's late occurrence overdue (spec 179)", () => {
    const once = {
      ...weekly,
      dueDate: "2025-01-01",
      task: { ...weekly.task, frequencyKind: "ONCE" as const },
      week: null,
    };

    expect(routineEffectiveState(once, clock)).toBe("OVERDUE");
    expect(
      routineEffectiveState(
        {
          ...weekly,
          dueDate: "2026-12-21",
          missedOn: "2026-12-21",
          task: {
            ...weekly.task,
            frequencyKind: "INTERVAL",
            time: { kind: "EXACT", time: "08:00" },
          },
          week: null,
        },
        clock,
      ),
    ).toBe("OVERDUE");
  });
});
