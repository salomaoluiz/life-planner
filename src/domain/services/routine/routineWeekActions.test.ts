import { routineWeekActions } from "./routineWeekActions";
import { VIEWER, WEEK_TODAY, weekItem, weekMark } from "./routineWeekFixtures";

function actions(
  dueDate: string,
  overrides: Parameters<typeof weekItem>[2] = {},
  extra: { isFamily?: boolean; readOnly?: boolean } = {},
) {
  return routineWeekActions({
    isFamily: true,
    item: weekItem("t", dueDate, { canRequest: true, ...overrides }),
    meId: VIEWER,
    readOnly: false,
    today: WEEK_TODAY,
    ...extra,
  });
}

describe("routineWeekActions (FR 15-16)", () => {
  it("SHOULD offer everything for my pending item today, in the artboard order", () => {
    expect(actions("2026-12-23")).toEqual({
      actions: [
        "done",
        "skip",
        "change",
        "pass",
        "swap",
        "markBy",
        "open",
        "history",
      ],
      reason: null,
    });
  });

  it("SHOULD offer Do it now AND skip three days ahead", () => {
    const result = actions("2026-12-26").actions;

    expect(result.slice(0, 2)).toEqual(["doNow", "skip"]);
    expect(result).not.toContain("done");
  });

  it("SHOULD offer the requests but not marking ten days ahead", () => {
    const result = actions("2027-01-02").actions;

    expect(result).toEqual(expect.arrayContaining(["pass", "swap", "change"]));
    expect(result).not.toContain("done");
    expect(result).not.toContain("doNow");
    expect(result).not.toContain("skip");
  });

  it("SHOULD offer only See task with the reason three weeks back", () => {
    expect(actions("2026-12-01")).toEqual({
      actions: ["open", "history"],
      reason: "OUT_OF_WINDOW",
    });
  });

  it("SHOULD keep a past ONCE task markable", () => {
    const once = weekItem("o", "2026-12-01");
    const result = routineWeekActions({
      isFamily: true,
      item: { ...once, task: { ...once.task, frequencyKind: "ONCE" } },
      meId: VIEWER,
      readOnly: false,
      today: WEEK_TODAY,
    });

    expect(result.actions).toEqual(expect.arrayContaining(["done", "skip"]));
    expect(result.reason).toBeNull();
  });

  it("SHOULD offer undo AND See task on a marked item", () => {
    expect(actions("2026-12-22", { mark: weekMark() })).toEqual({
      actions: ["undo", "open", "history"],
      reason: null,
    });
  });

  it("SHOULD NOT offer undo of a mark outside the window", () => {
    expect(actions("2026-12-01", { mark: weekMark() }).actions).toEqual([
      "open",
      "history",
    ]);
  });

  it("SHOULD offer only See task AND the history in a read-only family", () => {
    expect(actions("2026-12-23", {}, { readOnly: true })).toEqual({
      actions: ["open", "history"],
      reason: null,
    });
  });

  it("SHOULD NOT offer mark by on a personal item", () => {
    expect(actions("2026-12-23", {}, { isFamily: false }).actions).toEqual([
      "done",
      "skip",
      "open",
      "history",
    ]);
  });

  it("SHOULD offer cancel WHEN my request is open", () => {
    const result = actions("2026-12-24", {
      request: {
        expiresAt: "2026-12-24T00:00:00Z",
        id: "r",
        kind: "PASS",
        nobodyLeft: false,
        refusedById: null,
        status: "OPEN",
        targetUserId: null,
      },
    }).actions;

    expect(result).toContain("cancel");
    expect(result).not.toContain("pass");
  });
});

describe("goal tasks (spec 191 FR 18)", () => {
  const goal = { goal: 8, step: 1, total: 3, unit: "GLASSES" as const };

  it("SHOULD offer +step, Other value AND Undo instead of Mark done", () => {
    expect(actions("2026-12-23", { goal }).actions).toEqual([
      "goalAdd",
      "goalOther",
      "goalUndo",
      "skip",
      "change",
      "pass",
      "swap",
      "markBy",
      "open",
      "history",
    ]);
  });

  it("SHOULD leave Undo out WHEN nothing was logged", () => {
    const result = actions("2026-12-23", {
      goal: { ...goal, total: 0 },
    }).actions;

    expect(result).toContain("goalAdd");
    expect(result).not.toContain("goalUndo");
  });

  it("SHOULD keep +step on an auto done day AND hide the undo of its own mark", () => {
    const result = actions("2026-12-23", {
      goal: { ...goal, total: 8 },
      mark: weekMark(),
    }).actions;

    expect(result).toContain("goalAdd");
    expect(result).not.toContain("undo");
    expect(result).not.toContain("skip");
  });

  it("SHOULD offer only the undo of the skip WHEN the day was skipped", () => {
    const result = actions("2026-12-23", {
      goal,
      mark: weekMark({ status: "SKIPPED" }),
    }).actions;

    expect(result).toContain("undo");
    expect(result).not.toContain("goalAdd");
  });
});
