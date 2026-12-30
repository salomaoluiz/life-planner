import {
  cellVisible,
  dayDotTone,
  groupRoutineWeek,
  weekItemState,
} from "./groupRoutineWeek";
import {
  buildWeek,
  VIEWER,
  WEEK_CLOCK,
  weekGoal,
  weekItem,
  weekMark,
} from "./routineWeekFixtures";

function group(
  week = buildWeek(),
  extra: { filterRoutineIds?: string[]; ownerId?: string } = {},
) {
  return groupRoutineWeek({
    clock: WEEK_CLOCK,
    filterRoutineIds: [],
    week,
    ...extra,
  });
}

describe("rows (FR 3)", () => {
  it("SHOULD list the people in order AND the unassigned row last", () => {
    expect(group().rows.map((row) => [row.kind, row.userId])).toEqual([
      ["VIEWER", "user-a"],
      ["MEMBER", "user-b"],
      ["MEMBER", "user-c"],
      ["FORMER_MEMBER", "user-d"],
      ["UNASSIGNED", null],
    ]);
  });

  it("SHOULD leave the unassigned row out WHEN the read says so", () => {
    const rows = group(
      buildWeek({
        people: [{ kind: "VIEWER", name: "Alex", userId: VIEWER }],
        showUnassigned: false,
      }),
    ).rows;

    expect(rows.map((row) => row.kind)).toEqual(["VIEWER"]);
  });

  it("SHOULD place an item in the row the read gave it", () => {
    const grid = group(
      buildWeek({
        items: [
          weekItem("a", "2026-12-22"),
          weekItem("b", "2026-12-22", { rowUserId: "user-b" }),
          weekItem("c", "2026-12-22", { rowUserId: null }),
        ],
      }),
    );

    expect(grid.rows[0].cells["2026-12-22"].map((i) => i.taskId)).toEqual([
      "a",
    ]);
    expect(grid.rows[1].cells["2026-12-22"].map((i) => i.taskId)).toEqual([
      "b",
    ]);
    expect(grid.rows[4].cells["2026-12-22"].map((i) => i.taskId)).toEqual([
      "c",
    ]);
  });
});

describe("cells (FR 7)", () => {
  it("SHOULD order EXACT, then the periods, then ANY, then the names", () => {
    const grid = group(
      buildWeek({
        items: [
          weekItem("any", "2026-12-22", { time: { kind: "ANY" } }),
          weekItem("evening", "2026-12-22", {
            time: { kind: "PERIOD", period: "EVENING" },
          }),
          weekItem("morning", "2026-12-22", {
            time: { kind: "PERIOD", period: "MORNING" },
          }),
          weekItem("exact-late", "2026-12-22", {
            time: { kind: "EXACT", time: "21:00" },
          }),
          weekItem("exact", "2026-12-22", {
            time: { kind: "EXACT", time: "07:00" },
          }),
          weekItem("afternoon", "2026-12-22", {
            time: { kind: "PERIOD", period: "AFTERNOON" },
          }),
        ],
      }),
    );

    expect(grid.rows[0].cells["2026-12-22"].map((i) => i.taskId)).toEqual([
      "exact",
      "exact-late",
      "morning",
      "afternoon",
      "evening",
      "any",
    ]);
  });

  it("SHOULD show 4 items and +1 for five, all of them when expanded", () => {
    const items = ["a", "b", "c", "d", "e"].map((id) =>
      weekItem(id, "2026-12-22"),
    );

    expect(cellVisible(items, false)).toMatchObject({ moreCount: 1 });
    expect(cellVisible(items, false).shown).toHaveLength(4);
    expect(cellVisible(items, true)).toMatchObject({ moreCount: 0 });
    expect(cellVisible(items, true).shown).toHaveLength(5);
    expect(cellVisible(items.slice(0, 4), false).moreCount).toBe(0);
  });
});

describe("totals (FR 12-13)", () => {
  const week = buildWeek({
    items: [
      weekItem("done", "2026-12-21", { mark: weekMark() }),
      weekItem("skipped", "2026-12-21", {
        mark: weekMark({ status: "SKIPPED" }),
      }),
      weekItem("late", "2026-12-22"),
      weekItem("tpw", "2026-12-22", {
        mark: weekMark(),
        routineId: "routine-p",
        task: {
          ...weekItem("tpw", "2026-12-22").task,
          frequencyKind: "TIMES_PER_WEEK",
        },
        week: { done: 1, target: 3 },
      }),
    ],
    weekGoals: [weekGoal("gym", { done: 1 })],
  });

  it("SHOULD count skipped in the total only AND leave the TIMES_PER_WEEK marks out of the day", () => {
    const days = group(week).days;

    expect(days[0]).toMatchObject({ done: 1, total: 2 });
    expect(days[1]).toMatchObject({ done: 0, hasOverdue: true, total: 1 });
    expect(days[2]).toMatchObject({ isToday: true, total: 0 });
  });

  it("SHOULD add min(done, target)/target of each goal to the row", () => {
    expect(group(week).rows[0]).toMatchObject({ done: 2, total: 6 });
    expect(group(week).rows[0].goals).toEqual([
      expect.objectContaining({ done: 1, target: 3, taskId: "gym" }),
    ]);
  });

  it("SHOULD cap a goal that went over its target", () => {
    const over = buildWeek({ weekGoals: [weekGoal("gym", { done: 5 })] });

    expect(group(over).rows[0]).toMatchObject({ done: 3, total: 3 });
  });

  it("SHOULD recompute rows AND days from the routine filter", () => {
    const grid = group(week, { filterRoutineIds: ["routine-p"] });

    expect(grid.days[0].total).toBe(0);
    expect(grid.rows[0]).toMatchObject({ done: 1, total: 3 });
  });

  it("SHOULD keep one owner with the owner chip", () => {
    const family = group(week, { ownerId: "fam-1" });
    const personal = group(week, { ownerId: VIEWER });

    expect(family.rows[0].goals).toHaveLength(0);
    expect(personal.days[0].total).toBe(0);
    expect(personal.rows[0].goals).toHaveLength(1);
  });

  it("SHOULD say whether anything is left", () => {
    expect(group(week).hasItems).toBe(true);
    expect(group(buildWeek()).hasItems).toBe(false);
    expect(group(week, { filterRoutineIds: ["none"] }).hasItems).toBe(false);
  });
});

describe("Missed items (spec 179)", () => {
  it("SHOULD turn an unmarked interval item missed WHEN its missed day arrived", () => {
    const item = weekItem("a", "2026-12-15", { missedOn: "2026-12-16" });

    expect(weekItemState(item, WEEK_CLOCK)).toBe("MISSED");
  });

  it("SHOULD keep an overdue item overdue WHEN the missed day is ahead AND a ONCE item forever", () => {
    expect(
      weekItemState(
        weekItem("a", "2026-12-22", { missedOn: "2026-12-29" }),
        WEEK_CLOCK,
      ),
    ).toBe("OVERDUE");
    expect(weekItemState(weekItem("o", "2026-12-01"), WEEK_CLOCK)).toBe(
      "OVERDUE",
    );
  });

  it("SHOULD flag the day as missed, not overdue, WHEN it has only missed items", () => {
    const week = buildWeek({
      items: [weekItem("a", "2026-12-21", { missedOn: "2026-12-22" })],
    });
    const day = group(week).days.find((entry) => entry.date === "2026-12-21");

    expect(day).toMatchObject({ hasMissed: true, hasOverdue: false });
  });

  it("SHOULD carry the shortfall of an ended week on the goal", () => {
    const week = buildWeek({
      weekGoals: [weekGoal("gym", { done: 3, missed: 1, target: 4 })],
    });

    expect(group(week).rows[0].goals[0]).toMatchObject({ done: 3, missed: 1 });
  });
});

describe("dayDotTone (FR 19)", () => {
  const base = {
    date: "d",
    done: 0,
    hasMissed: false,
    hasOverdue: false,
    isToday: false,
  };

  it("SHOULD pick the tone of the day", () => {
    expect(dayDotTone({ ...base, total: 0 })).toBe("none");
    expect(dayDotTone({ ...base, done: 2, total: 2 })).toBe("success");
    expect(dayDotTone({ ...base, hasOverdue: true, total: 2 })).toBe("danger");
    expect(dayDotTone({ ...base, done: 1, total: 2 })).toBe("neutral");
    expect(dayDotTone({ ...base, hasMissed: true, total: 2 })).toBe("neutral");
  });
});
