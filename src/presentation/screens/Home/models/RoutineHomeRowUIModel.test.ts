import { fakeT, homePending, routineHome } from "./mocks/routinesHome.fixture";
import { buildRoutineHomeRow } from "./RoutineHomeRowUIModel";

const { routines } = routineHome();

describe("buildRoutineHomeRow", () => {
  it("SHOULD show the exact time, the routine and the mark label", () => {
    const row = buildRoutineHomeRow(
      { row: homePending("a"), struck: false },
      routines,
      fakeT,
    );

    expect(row.timeLabel).toBe("19:00");
    expect(row.routineLine).toBe("Mel care");
    expect(row.dotTint).toBe("#C2410C");
    expect(row.overdue).toBe(false);
    expect(row.struck).toBe(false);
    expect(row.anyMember).toBe(false);
    expect(row.checkLabel).toContain("home.routines.markDone");
    expect(row.checkLabel).toContain("Task a");
  });

  it("SHOULD add the lowercase period to the routine line AND show the capitalized period on the right", () => {
    const row = buildRoutineHomeRow(
      {
        row: homePending("a", { time: { kind: "PERIOD", period: "EVENING" } }),
        struck: false,
      },
      routines,
      (key, params) =>
        key === "home.routines.period.evening"
          ? "Evening"
          : (fakeT(key, params) as string),
    );

    expect(row.timeLabel).toBe("Evening");
    expect(row.routineLine).toContain("home.routines.routineLine");
    expect(row.routineLine).toContain('"period":"evening"');
  });

  it("SHOULD say Any time for an any-time task", () => {
    const row = buildRoutineHomeRow(
      { row: homePending("a", { time: { kind: "ANY" } }), struck: false },
      routines,
      fakeT,
    );

    expect(row.timeLabel).toBe("home.routines.anyTime");
  });

  it("SHOULD replace the time with Overdue AND flag the any member badge", () => {
    const row = buildRoutineHomeRow(
      {
        row: homePending("a", { anyMember: true, state: "OVERDUE" }),
        struck: false,
      },
      routines,
      fakeT,
    );

    expect(row.timeLabel).toBe("home.routines.overdue");
    expect(row.overdue).toBe(true);
    expect(row.anyMember).toBe(true);
  });

  it("SHOULD label a struck row Undo AND fall back for a missing routine", () => {
    const row = buildRoutineHomeRow(
      { row: homePending("a", { routineId: "missing" }), struck: true },
      routines,
      fakeT,
    );

    expect(row.checkLabel).toContain("home.routines.undoTask");
    expect(row.routineLine).toBe("");
    expect(row.dotTint).toBeUndefined();
    expect(row.struck).toBe(true);
  });

  it("SHOULD warn with the worst word of the linked items, none for a task without low or out items (spec 186 FR 17)", () => {
    function stockOf(items: { itemId: string; state: "LOW" | "OUT" }[]) {
      return buildRoutineHomeRow(
        { row: homePending("a", { stockItems: items }), struck: false },
        routines,
        fakeT,
      ).stock;
    }

    expect(stockOf([])).toBeNull();
    expect(stockOf([{ itemId: "i-1", state: "LOW" }])).toEqual({
      label: "routines.stock.badge.low",
      state: "LOW",
    });
    expect(
      stockOf([
        { itemId: "i-1", state: "LOW" },
        { itemId: "i-2", state: "OUT" },
      ]),
    ).toEqual({ label: "routines.stock.badge.out", state: "OUT" });
  });

  it("SHOULD show N pts on a pending row, +N on a ticked one AND nothing without points (spec 189)", () => {
    const pending = buildRoutineHomeRow(
      { row: homePending("a", { points: 20 }), struck: false },
      routines,
      fakeT,
    );
    const ticked = buildRoutineHomeRow(
      { row: homePending("a", { points: 20 }), struck: true },
      routines,
      fakeT,
    );
    const none = buildRoutineHomeRow(
      { row: homePending("a"), struck: false },
      routines,
      fakeT,
    );

    expect(pending.points).toEqual({
      done: false,
      label: 'routines.points.row.pts {"count":20}',
    });
    expect(ticked.points).toEqual({
      done: true,
      label: 'routines.points.row.plus {"count":20}',
    });
    expect(none.points).toBeNull();
  });
});
