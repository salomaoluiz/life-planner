import { RoutineRefused } from "@domain/entities/errors";

import {
  consumptionBody,
  emptyToNull,
  frequencyBody,
  markWriteBody,
  normalizeMarkInput,
  normalizeRotationInput,
  normalizeRoutineInput,
  normalizeTaskInput,
  quantityBody,
  taskWriteBody,
} from "./routineInput";

describe("normalizeTaskInput", () => {
  const base = {
    frequency: { kind: "ONCE" as const },
    name: "  Trash  ",
    startDate: "2026-12-28",
    time: { kind: "ANY" as const },
  };

  it("SHOULD trim the name, clear an empty note AND drop the end date of a one-time task", () => {
    expect(
      normalizeTaskInput({ ...base, endDate: "2027-01-01", notes: "  " }),
    ).toMatchObject({ endDate: null, name: "Trash", notes: null });
  });

  it("SHOULD collapse seven weekdays every week into every day", () => {
    expect(
      normalizeTaskInput({
        ...base,
        frequency: {
          interval: 1,
          kind: "INTERVAL",
          unit: "WEEK",
          weekdays: [1, 2, 3, 4, 5, 6, 7],
        },
      }).frequency,
    ).toEqual({ interval: 1, kind: "INTERVAL", unit: "DAY" });
  });

  it("SHOULD leave an untouched partial update alone", () => {
    expect(normalizeTaskInput({ archived: true })).toEqual({ archived: true });
  });
});

describe("normalizeRoutineInput", () => {
  it("SHOULD trim the name AND turn an empty description into null", () => {
    expect(
      normalizeRoutineInput({ description: "  ", name: " House " }),
    ).toEqual({ description: null, name: "House" });
  });

  it("SHOULD keep fields that were not sent undefined", () => {
    expect(normalizeRoutineInput({ name: "x" })).toEqual({
      name: "x",
    });
  });
});

describe("emptyToNull", () => {
  it("SHOULD trim AND map blank to null", () => {
    expect(emptyToNull(undefined)).toBeNull();
    expect(emptyToNull(" a ")).toBe("a");
  });
});

describe("normalizeMarkInput (spec 174)", () => {
  it("SHOULD keep a done mark with or without a person", () => {
    expect(normalizeMarkInput({ doneById: "u-2", status: "DONE" })).toEqual({
      doneById: "u-2",
      status: "DONE",
    });
    expect(normalizeMarkInput({ status: "DONE" })).toEqual({ status: "DONE" });
  });

  it("SHOULD trim the text AND drop the empty one", () => {
    expect(
      normalizeMarkInput({ skipReason: " Rain ", status: "SKIPPED" }),
    ).toEqual({ skipReason: "Rain", status: "SKIPPED" });
    expect(
      normalizeMarkInput({
        skipReason: "  ",
        skipReasonKey: "TRAVELING",
        status: "SKIPPED",
      }),
    ).toEqual({ skipReasonKey: "TRAVELING", status: "SKIPPED" });
  });

  it("SHOULD accept 200 characters AND refuse 201", () => {
    expect(
      normalizeMarkInput({ skipReason: "x".repeat(200), status: "SKIPPED" }),
    ).not.toBeNull();
    expect(
      normalizeMarkInput({ skipReason: "x".repeat(201), status: "SKIPPED" }),
    ).toBeNull();
  });
});

describe("rotation input (spec 175)", () => {
  const base = {
    frequency: { interval: 1, kind: "INTERVAL" as const, unit: "DAY" as const },
    name: "Trash",
    startDate: "2026-12-28",
    time: { kind: "ANY" as const },
  };

  it("SHOULD trim the ids AND drop a start equal to the first member", () => {
    expect(
      normalizeRotationInput({
        memberIds: [" u-1 ", "u-2"],
        startMemberId: "u-1",
        unit: "WEEK",
      }),
    ).toEqual({ memberIds: ["u-1", "u-2"], unit: "WEEK" });
  });

  it("SHOULD keep a start that is not the first member AND NOT de-duplicate members", () => {
    expect(
      normalizeRotationInput({
        memberIds: ["u-1", "u-1", "u-2"],
        startMemberId: "u-2",
        unit: "OCCURRENCE",
      }),
    ).toEqual({
      memberIds: ["u-1", "u-1", "u-2"],
      startMemberId: "u-2",
      unit: "OCCURRENCE",
    });
  });

  it("SHOULD normalize the rotation of a task input AND keep an explicit null", () => {
    expect(
      normalizeTaskInput({
        ...base,
        assigneeIds: [],
        rotation: {
          memberIds: ["u-1", "u-2"],
          startMemberId: "u-1",
          unit: "WEEK",
        },
      }).rotation,
    ).toEqual({ memberIds: ["u-1", "u-2"], unit: "WEEK" });
    expect(
      normalizeTaskInput({ assigneeIds: ["u-1"], rotation: null }),
    ).toMatchObject({ assigneeIds: ["u-1"], rotation: null });
    expect(normalizeTaskInput({ ...base })).not.toHaveProperty("rotation");
  });

  it("SHOULD refuse a rotation together with assignees (ROTATION_WITH_ASSIGNEES)", () => {
    expect(() =>
      normalizeTaskInput({
        ...base,
        assigneeIds: ["u-1"],
        rotation: { memberIds: ["u-1", "u-2"], unit: "WEEK" },
      }),
    ).toThrow(RoutineRefused);
  });
});

describe("expected assignees (spec 176)", () => {
  it("SHOULD keep the guard together with the new assignees", () => {
    expect(
      normalizeTaskInput({
        assigneeIds: ["u-2"],
        expectedAssigneeIds: ["u-1"],
      }),
    ).toEqual({ assigneeIds: ["u-2"], expectedAssigneeIds: ["u-1"] });
  });

  it("SHOULD drop the guard when there are no new assignees", () => {
    expect(
      normalizeTaskInput({ expectedAssigneeIds: ["u-1"], weight: 3 }),
    ).toEqual({ weight: 3 });
  });
});

describe("normalizeMarkInput note and doneOn (spec 185)", () => {
  it("SHOULD trim the note, send an empty one as null (clears it) AND keep doneOn", () => {
    expect(
      normalizeMarkInput({
        doneOn: "2026-12-20",
        note: "  Used vinegar ",
        status: "DONE",
      }),
    ).toEqual({ doneOn: "2026-12-20", note: "Used vinegar", status: "DONE" });
    expect(normalizeMarkInput({ note: "   ", status: "DONE" })).toEqual({
      note: null,
      status: "DONE",
    });
    expect(normalizeMarkInput({ note: null, status: "DONE" })).toEqual({
      note: null,
      status: "DONE",
    });
  });

  it("SHOULD accept 200 characters AND refuse 201 with NOTE_TOO_LONG", () => {
    expect(
      normalizeMarkInput({ note: "x".repeat(200), status: "DONE" }),
    ).not.toBeNull();
    expect(() =>
      normalizeMarkInput({ note: "x".repeat(201), status: "DONE" }),
    ).toThrow(RoutineRefused);
    expect(() =>
      normalizeMarkInput({ note: "x".repeat(201), status: "DONE" }),
    ).toThrow(expect.objectContaining({ routineCode: "NOTE_TOO_LONG" }));
  });
});

describe("task write body (spec 185)", () => {
  const weekly = {
    interval: 2,
    kind: "INTERVAL" as const,
    unit: "WEEK" as const,
    weekdays: [],
  };

  it("SHOULD drop the weekdays of a WEEK frequency that counts from the last time done", () => {
    expect(frequencyBody(weekly, "FROM_LAST_DONE")).toEqual({
      interval: 2,
      kind: "INTERVAL",
      unit: "WEEK",
    });
  });

  it("SHOULD keep the weekdays of a calendar task AND the other frequencies", () => {
    expect(frequencyBody({ ...weekly, weekdays: [1, 3] })).toEqual({
      ...weekly,
      weekdays: [1, 3],
    });
    expect(
      frequencyBody(
        { interval: 3, kind: "INTERVAL", unit: "MONTH" },
        "FROM_LAST_DONE",
      ),
    ).toEqual({ interval: 3, kind: "INTERVAL", unit: "MONTH" });
  });

  it("SHOULD rewrite only the frequency of a body AND leave a body without one alone", () => {
    expect(
      taskWriteBody({
        frequency: weekly,
        name: "Mop",
        scheduleMode: "FROM_LAST_DONE" as const,
      }),
    ).toEqual({
      frequency: { interval: 2, kind: "INTERVAL", unit: "WEEK" },
      name: "Mop",
      scheduleMode: "FROM_LAST_DONE",
    });
    expect(taskWriteBody({ scheduleMode: "CALENDAR" })).toEqual({
      scheduleMode: "CALENDAR",
    });
  });
});

describe("stock bodies (spec 186)", () => {
  it("SHOULD format a quantity with 3 places", () => {
    expect(quantityBody(0.2)).toBe("0.200");
    expect(quantityBody(3)).toBe("3.000");
  });

  it("SHOULD send a skip without a quantity AND an entry without one as it is", () => {
    expect(
      consumptionBody([
        { itemId: "a", quantity: 0.15 },
        { itemId: "b", quantity: 2, skip: true },
        { itemId: "c" },
      ]),
    ).toEqual([
      { itemId: "a", quantity: "0.150" },
      { itemId: "b", skip: true },
      { itemId: "c" },
    ]);
  });

  it("SHOULD add `consumption` to a DONE mark only when it has one", () => {
    expect(
      markWriteBody({
        consumption: [{ itemId: "a", quantity: 1 }],
        status: "DONE",
      }),
    ).toEqual({
      consumption: [{ itemId: "a", quantity: "1.000" }],
      status: "DONE",
    });
    expect(markWriteBody({ status: "DONE" })).toEqual({ status: "DONE" });
    expect(markWriteBody({ status: "SKIPPED" })).toEqual({
      status: "SKIPPED",
    });
  });

  it("SHOULD keep `consumption` when the mark input is normalized", () => {
    expect(
      normalizeMarkInput({
        consumption: [{ itemId: "a" }],
        status: "DONE",
      }),
    ).toEqual({ consumption: [{ itemId: "a" }], status: "DONE" });
  });

  it("SHOULD put the links of a task write in the body (`[]` clears, absent leaves them alone)", () => {
    expect(
      taskWriteBody({ stockItems: [{ itemId: "a", quantity: 0.2 }] }),
    ).toEqual({ stockItems: [{ itemId: "a", quantity: "0.200" }] });
    expect(taskWriteBody({ stockItems: [] })).toEqual({ stockItems: [] });
    expect(taskWriteBody({})).toEqual({});
  });
});

describe("normalizeMarkInput comment (spec 190)", () => {
  it("SHOULD trim the comment AND keep it on a skip AND on a done mark", () => {
    expect(
      normalizeMarkInput({
        comment: { body: "  Rain  " },
        skipReasonKey: "NO_TIME",
        status: "SKIPPED",
      }),
    ).toEqual({
      comment: { body: "Rain" },
      skipReasonKey: "NO_TIME",
      status: "SKIPPED",
    });
    expect(
      normalizeMarkInput({
        comment: { body: "Thanks" },
        doneById: "u-2",
        status: "DONE",
      }),
    ).toEqual({
      comment: { body: "Thanks" },
      doneById: "u-2",
      status: "DONE",
    });
  });

  it("SHOULD drop an empty comment", () => {
    expect(
      normalizeMarkInput({ comment: { body: "   " }, status: "SKIPPED" }),
    ).toEqual({ status: "SKIPPED" });
  });
});
