import { RoutineHomePending } from "@domain/entities/routine/RoutineHomeEntities";

import { homeRowKey, routineHomeRows } from "./routineHomeRows";

function pending(
  id: string,
  time: RoutineHomePending["time"],
  state: RoutineHomePending["state"] = "PENDING",
): RoutineHomePending {
  return {
    anyMember: false,
    dueDate: "2026-12-24",
    name: id,
    ownerUserId: "me",
    roomId: null,
    routineId: "r",
    state,
    stockItems: [],
    stockMode: "AUTO",
    taskId: id,
    time,
  };
}

const NOON = { minutes: 12 * 60, today: "2026-12-24" };
function exact(time: string) {
  return { kind: "EXACT" as const, time };
}

function ids(result: ReturnType<typeof routineHomeRows>): string[] {
  return result.rows.map((item) => item.row.taskId);
}

describe("routineHomeRows", () => {
  it("SHOULD show 3 rows and count the rest", () => {
    const result = routineHomeRows({
      clock: NOON,
      pending: ["a", "b", "c", "d", "e"].map((id, index) =>
        pending(id, exact(`1${index}:00`)),
      ),
      pendingTotal: 5,
      struck: [],
    });

    expect(ids(result)).toEqual(["a", "b", "c"]);
    expect(result.moreCount).toBe(2);
  });

  it("SHOULD turn a row overdue when the clock passes its time and move it to the top", () => {
    const input = {
      pending: [
        pending("later", exact("13:00")),
        pending("soon", exact("14:00")),
      ],
      pendingTotal: 2,
      struck: [],
    };

    expect(ids(routineHomeRows({ ...input, clock: NOON }))).toEqual([
      "later",
      "soon",
    ]);

    const result = routineHomeRows({
      ...input,
      clock: { minutes: 13 * 60 + 1, today: "2026-12-24" },
    });

    expect(ids(result)).toEqual(["later", "soon"]);
    expect(result.rows[0].row.state).toBe("OVERDUE");
    expect(result.rows[1].row.state).toBe("PENDING");

    const moved = routineHomeRows({
      clock: { minutes: 14 * 60 + 1, today: "2026-12-24" },
      pending: [
        pending("any", { kind: "ANY" }),
        pending("soon", exact("14:00")),
      ],
      pendingTotal: 2,
      struck: [],
    });

    expect(ids(moved)).toEqual(["soon", "any"]);
    expect(moved.rows[0].row.state).toBe("OVERDUE");
  });

  it("SHOULD keep a lingering row in its slot, then let the next one enter", () => {
    const struck = pending("a", exact("10:00"));
    const rest = ["b", "c", "d"].map((id, index) =>
      pending(id, exact(`1${index + 1}:00`)),
    );
    const lingering = routineHomeRows({
      clock: NOON,
      pending: rest,
      pendingTotal: 3,
      struck: [struck],
    });

    expect(ids(lingering)).toEqual(["a", "b", "c"]);
    expect(lingering.rows[0].struck).toBe(true);
    expect(lingering.moreCount).toBe(1);

    const gone = routineHomeRows({
      clock: NOON,
      pending: rest,
      pendingTotal: 3,
      struck: [],
    });

    expect(ids(gone)).toEqual(["b", "c", "d"]);
    expect(gone.moreCount).toBe(0);
  });

  it("SHOULD keep the more count honest when the server holds more than it sent", () => {
    const result = routineHomeRows({
      clock: NOON,
      pending: ["a", "b", "c", "d"].map((id, index) =>
        pending(id, exact(`1${index}:00`)),
      ),
      pendingTotal: 31,
      struck: [],
    });

    expect(result.moreCount).toBe(28);
  });

  it("SHOULD NOT list a lingering row twice WHEN a refetch still sends it", () => {
    const a = pending("a", exact("10:00"));
    const b = pending("b", exact("11:00"));
    const result = routineHomeRows({
      clock: NOON,
      pending: [a, b],
      pendingTotal: 2,
      struck: [a],
    });

    expect(ids(result)).toEqual(["a", "b"]);
    expect(result.rows[0].struck).toBe(true);
    expect(result.moreCount).toBe(0);
  });

  it("SHOULD never go negative AND key a row by task and date", () => {
    expect(
      routineHomeRows({
        clock: NOON,
        pending: [pending("a", { kind: "ANY" })],
        pendingTotal: 0,
        struck: [],
      }).moreCount,
    ).toBe(0);
    expect(homeRowKey(pending("a", { kind: "ANY" }))).toBe("a|2026-12-24");
  });
});
