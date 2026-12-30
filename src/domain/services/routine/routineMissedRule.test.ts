import { MISSED_FIXTURES } from "./routineMissedFixtures";
import { routineIsMissed, routineMissedDeadline } from "./routineMissedRule";

describe("routineIsMissed", () => {
  it.each(MISSED_FIXTURES)("SHOULD $name", (fixture) => {
    expect(
      routineIsMissed({
        clock: { today: fixture.today },
        frequencyKind: fixture.frequencyKind,
        mark: null,
        missedOn: fixture.missedOn,
      }),
    ).toBe(fixture.missed);
  });

  it("SHOULD never flag a marked occurrence", () => {
    expect(
      routineIsMissed({
        clock: { today: "2026-12-30" },
        frequencyKind: "INTERVAL",
        mark: { status: "DONE" },
        missedOn: "2026-12-23",
      }),
    ).toBe(false);
  });

  it("SHOULD flip exactly at the missed day (midnight edge)", () => {
    const base = {
      frequencyKind: "INTERVAL" as const,
      mark: null,
      missedOn: "2026-12-23",
    };

    expect(routineIsMissed({ ...base, clock: { today: "2026-12-22" } })).toBe(
      false,
    );
    expect(routineIsMissed({ ...base, clock: { today: "2026-12-23" } })).toBe(
      true,
    );
  });
});

describe("routineMissedDeadline", () => {
  it("SHOULD say NEXT when the next due date is the limit", () => {
    expect(
      routineMissedDeadline({
        frequencyKind: "INTERVAL",
        missedBy: "NEXT_OCCURRENCE",
        missedOn: "2026-12-25",
      }),
    ).toEqual({ date: "2026-12-25", kind: "NEXT" });
  });

  it("SHOULD say DAYS when the 7 day limit applies", () => {
    expect(
      routineMissedDeadline({
        frequencyKind: "INTERVAL",
        missedBy: "DAYS_LIMIT",
        missedOn: "2026-12-26",
      }),
    ).toEqual({ date: "2026-12-26", kind: "DAYS" });
  });

  it("SHOULD say ONCE for a task that never gets missed", () => {
    expect(
      routineMissedDeadline({
        frequencyKind: "ONCE",
        missedBy: null,
        missedOn: null,
      }),
    ).toEqual({ date: null, kind: "ONCE" });
  });
});
