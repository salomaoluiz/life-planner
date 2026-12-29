import { RoutineRefused } from "@domain/entities/errors";

import {
  emptyToNull,
  normalizeMarkInput,
  normalizeRotationInput,
  normalizeRoutineInput,
  normalizeTaskInput,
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
