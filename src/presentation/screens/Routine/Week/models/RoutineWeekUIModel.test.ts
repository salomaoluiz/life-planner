import { groupRoutineWeek } from "@domain/services/routine/groupRoutineWeek";
import {
  buildWeek,
  WEEK_CLOCK,
  weekItem,
  weekMark,
} from "@domain/services/routine/routineWeekFixtures";
import enUS from "@presentation/i18n/translations/en-US";

import { keyT, sampleWeek, VIEWER } from "../mocks/week.mocks";
import {
  itemKey,
  personNameOf,
  toChipUI,
  toDaySections,
  toDetailUI,
  toRowUI,
  UNASSIGNED_ID,
  weekToDay,
  WeekUIContext,
} from "./RoutineWeekUIModel";

function ctxOf(week = sampleWeek()): WeekUIContext {
  return {
    clock: WEEK_CLOCK,
    languageTag: "en-US",
    meId: VIEWER,
    t: keyT as never,
    week,
  };
}

describe("toChipUI (FR 7-8)", () => {
  it("SHOULD name the task AND say task, state, person AND date to a screen reader", () => {
    const chip = toChipUI(
      weekItem("dishes", "2026-12-23", { name: "Dishes" }),
      ctxOf(),
    );

    expect(chip.label).toBe("Dishes");
    expect(chip.state).toBe("pending");
    expect(chip.key).toBe("dishes|2026-12-23");
    expect(chip.accessibilityLabel).toContain("routines.week.a11y.item");
    expect(chip.accessibilityLabel).toContain('"person":"Alex"');
    expect(chip.accessibilityLabel).toContain(
      '"state":"routines.week.state.pending"',
    );
  });

  it("SHOULD prefix Not done AND draw it muted for an old unmarked item", () => {
    const chip = toChipUI(
      weekItem("old", "2026-12-01", { name: "Old" }),
      ctxOf(),
    );

    expect(chip.state).toBe("muted");
    expect(chip.label).toBe("routines.week.state.notDone · Old");
  });

  it("SHOULD paint a done mark done AND the unassigned person with the unassigned label", () => {
    const done = toChipUI(
      weekItem("t", "2026-12-22", { mark: weekMark(), rowUserId: null }),
      ctxOf(),
    );

    expect(done.state).toBe("done");
    expect(done.accessibilityLabel).toContain("routines.week.unassigned");
  });
});

describe("toRowUI (FR 3, 11-13)", () => {
  const week = sampleWeek();
  const grid = groupRoutineWeek({
    clock: WEEK_CLOCK,
    filterRoutineIds: [],
    week,
  });
  const rows = grid.rows.map((row) => toRowUI(row, ctxOf(week)));

  it("SHOULD name each row AND hint the former and the unassigned ones", () => {
    expect(rows.map((row) => [row.id, row.name, row.hint])).toEqual([
      ["user-a", "Alex", "routines.week.hintViewer"],
      ["user-b", "Sam", ""],
      ["user-c", "Taylor", ""],
      ["user-d", "Lee", "routines.week.leftFamily"],
      [
        UNASSIGNED_ID,
        "routines.week.unassigned",
        "routines.week.unassignedHint",
      ],
    ]);
  });

  it("SHOULD give the row end AND the goal count AND progress", () => {
    expect(rows[0].end).toBe("2/10");
    expect(rows[0].goals).toEqual([
      {
        count: "1/3",
        key: "gym",
        label: "gym",
        progress: 1 / 3,
        taskId: "gym",
      },
    ]);
    expect(rows[0].cells["2026-12-26"]).toHaveLength(5);
  });
});

describe("toDetailUI (FR 9, 15-16)", () => {
  it("SHOULD offer the shared actions of an open item today, the primary one flagged", () => {
    const detail = toDetailUI(
      weekItem("dishes", "2026-12-23", { canRequest: true }),
      ctxOf(),
    );

    expect(detail.actions.map((action) => action.name)).toEqual([
      "done",
      "skip",
      "change",
      "pass",
      "swap",
      "markBy",
      "open",
    ]);
    expect(detail.actions[0]).toMatchObject({
      label: "routines.week.action.done",
      primary: true,
    });
    expect(detail.stateLabel).toBe("routines.week.state.pending");
    expect(detail.stateTone).toBe("secondary");
    expect(detail.person).toEqual({ name: "Alex", neutral: false });
  });

  it("SHOULD say Not done AND offer only See task with the reason three weeks back", () => {
    const detail = toDetailUI(weekItem("old", "2026-12-01"), ctxOf());

    expect(detail.actions.map((action) => action.name)).toEqual(["open"]);
    expect(detail.stateLabel).toBe("routines.week.state.notDoneDetail");
    expect(detail.stateTone).toBe("expense");
    expect(detail.reason).toContain("routines.week.outOfWindow.mark");
  });

  it("SHOULD say overdue since the date for an overdue item inside the window", () => {
    const detail = toDetailUI(weekItem("late", "2026-12-21"), ctxOf());

    expect(detail.stateLabel).toContain("routines.week.state.overdueSince");
    expect(detail.reason).toBeNull();
  });

  it("SHOULD show done in the income tone AND offer undo", () => {
    const detail = toDetailUI(
      weekItem("t", "2026-12-22", { mark: weekMark() }),
      ctxOf(),
    );

    expect(detail.stateTone).toBe("income");
    expect(detail.actions.map((action) => action.name)).toEqual([
      "undo",
      "open",
    ]);
  });

  it("SHOULD offer only See task in a read-only family", () => {
    const week = buildWeek({
      items: [weekItem("t", "2026-12-23")],
      routines: {
        "routine-f": {
          ...buildWeek().routines["routine-f"],
          readOnly: true,
        },
      },
    });

    expect(
      toDetailUI(week.items[0], ctxOf(week)).actions.map(
        (action) => action.name,
      ),
    ).toEqual(["open"]);
  });
});

describe("toDaySections (FR 19)", () => {
  it("SHOULD list every item AND leave out the people with nothing that day", () => {
    const week = sampleWeek();
    const grid = groupRoutineWeek({
      clock: WEEK_CLOCK,
      filterRoutineIds: [],
      week,
    });
    const rows = grid.rows.map((row) => toRowUI(row, ctxOf(week)));
    const days = toDaySections(grid.days, rows, ctxOf(week));
    const wednesday = days.find((day) => day.date === "2026-12-23");
    const saturday = days.find((day) => day.date === "2026-12-26");

    expect(days).toHaveLength(7);
    expect(wednesday?.isToday).toBe(true);
    expect(wednesday?.title).toContain("routines.week.dayToday");
    expect(wednesday?.groups.map((group) => group.id)).toEqual([
      "user-a",
      UNASSIGNED_ID,
    ]);
    expect(saturday?.groups[0].items).toHaveLength(5);
    expect(days.find((day) => day.date === "2026-12-25")?.groups).toEqual([]);
  });

  it("SHOULD tag a pending item with its state AND a swapped one as your turn", () => {
    const week = buildWeek({
      items: [
        weekItem("p", "2026-12-23"),
        weekItem("o", "2026-12-23", {
          override: {
            changedById: "user-b",
            previousUserId: "user-b",
            source: "REQUEST",
            userId: VIEWER,
          },
        }),
      ],
    });
    const grid = groupRoutineWeek({
      clock: WEEK_CLOCK,
      filterRoutineIds: [],
      week,
    });
    const rows = grid.rows.map((row) => toRowUI(row, ctxOf(week)));
    const items = toDaySections(grid.days, rows, ctxOf(week))[2].groups[0]
      .items;

    expect(items.find((item) => item.item.taskId === "p")?.tag).toEqual({
      label: "routines.week.state.pending",
      tone: "neutral",
    });
    expect(items.find((item) => item.item.taskId === "o")?.tag).toEqual({
      label: "routines.swap.row.yourTurn",
      tone: "accent",
    });
  });
});

it("SHOULD adapt the week to a day read AND key an item by task and date", () => {
  const week = sampleWeek();

  expect(weekToDay(week)).toMatchObject({
    date: "2026-12-23",
    items: week.items,
    routines: week.routines,
    today: "2026-12-23",
  });
  expect(itemKey(week.items[0])).toBe("dishes|2026-12-23");
});

it("SHOULD have every key it asks for in the en-US file", () => {
  const keys = [
    "action.done",
    "action.doNow",
    "state.notDoneDetail",
    "state.overdueSince",
    "outOfWindow.mark",
    "a11y.item",
  ];
  const table = enUS.translation.routines.week as Record<string, unknown>;

  keys.forEach((key) =>
    expect(
      key
        .split(".")
        .reduce<unknown>(
          (node, part) => (node as Record<string, unknown>)[part],
          table,
        ),
    ).toBeTruthy(),
  );
});

describe("the corners of the week model", () => {
  const swapped = weekItem("o", "2026-12-23", {
    override: {
      changedById: "user-b",
      previousUserId: "user-b",
      source: "REQUEST",
      userId: VIEWER,
    },
  });

  it("SHOULD name a person who is no longer in the week as a former member", () => {
    expect(personNameOf("ghost", ctxOf())).toBe("routines.formerMember");
    expect(personNameOf(null, ctxOf())).toBe("routines.week.unassigned");
    expect(personNameOf("user-b", ctxOf())).toBe("Sam");
  });

  it("SHOULD name a row of a missing person AND show no progress for a goal with no target", () => {
    const week = sampleWeek();
    const base = groupRoutineWeek({
      clock: WEEK_CLOCK,
      filterRoutineIds: [],
      week,
    }).rows[1];
    const row = toRowUI(
      {
        ...base,
        goals: [{ done: 2, name: "g", target: 0, taskId: "g" }],
        userId: "ghost",
      } as never,
      ctxOf(week),
    );

    expect(row.name).toBe("routines.formerMember");
    expect(row.goals[0].progress).toBe(0);
  });

  it("SHOULD show the swap badge in the detail only for a swapped item", () => {
    const week = buildWeek({ items: [swapped, weekItem("p", "2026-12-23")] });

    expect(toDetailUI(swapped, ctxOf(week)).badge).not.toBeNull();
    expect(toDetailUI(week.items[1], ctxOf(week)).badge).toBeNull();
  });

  it("SHOULD skip a row with no cell for the day AND tag a muted item as not done", () => {
    const old = weekItem("old", "2026-12-23", { mark: null });
    const week = buildWeek({ items: [old, weekItem("p", "2026-12-23")] });
    const grid = groupRoutineWeek({
      clock: WEEK_CLOCK,
      filterRoutineIds: [],
      week,
    });
    const rows = grid.rows.map((row) => toRowUI(row, ctxOf(week)));
    const empty = { ...rows[0], cells: {}, id: "empty" };
    const sections = toDaySections(grid.days, [empty, ...rows], ctxOf(week));
    const chip = toChipUI(weekItem("m", "2026-12-01"), ctxOf(week));

    expect(sections[2].groups.map((group) => group.id)).not.toContain("empty");
    expect(chip.state).toBe("muted");
    expect(
      toDaySections(
        grid.days,
        [{ ...empty, cells: { "2026-12-23": [chip] } }],
        ctxOf(week),
      )[2].groups[0].items[0].tag.label,
    ).toBe("routines.week.state.notDone");
  });
});
