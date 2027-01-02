import { taskFixture } from "../../../mocks/fixtures";
import {
  canCountFromLastDone,
  defaultTaskForm,
  effectiveMaintenance,
  formatTimeInput,
  formFromFrequencyTime,
  fromTask,
  goalAmountError,
  isTaskFormValid,
  planShown,
  taskFormErrors,
  TaskFormState,
  toTaskFrequency,
  toTaskInput,
  toTaskTime,
} from "./taskFormMapping";

const today = "2026-12-21";

function form(overrides: Partial<TaskFormState> = {}): TaskFormState {
  return { ...defaultTaskForm(today), name: "Dishes", ...overrides };
}

describe("defaultTaskForm", () => {
  it("SHOULD start on today, every day, any time AND with today's weekday", () => {
    expect(defaultTaskForm(today)).toMatchObject({
      endDate: "",
      frequency: "daily",
      startDate: today,
      timeChoice: "any",
      weekdays: [1],
      weeks: 1,
    });
  });
});

describe("toTaskFrequency", () => {
  it.each([
    [{ frequency: "daily" }, { interval: 1, kind: "INTERVAL", unit: "DAY" }],
    [
      { everyInterval: 3, everyUnit: "MONTH", frequency: "every" },
      { interval: 3, kind: "INTERVAL", unit: "MONTH" },
    ],
    [{ frequency: "once" }, { kind: "ONCE" }],
    [
      { frequency: "timesPerWeek", times: 2 },
      { kind: "TIMES_PER_WEEK", timesPerWeek: 2 },
    ],
    [
      { frequency: "weekdays", weekdays: [5, 1, 3], weeks: 2 },
      { interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [1, 3, 5] },
    ],
  ] as [Partial<TaskFormState>, unknown][])(
    "SHOULD map %j",
    (overrides, expected) => {
      expect(toTaskFrequency(form(overrides))).toEqual(expected);
    },
  );

  it("SHOULD turn seven weekdays every week into every day (FR 28)", () => {
    expect(
      toTaskFrequency(
        form({ frequency: "weekdays", weekdays: [1, 2, 3, 4, 5, 6, 7] }),
      ),
    ).toEqual({ interval: 1, kind: "INTERVAL", unit: "DAY" });
  });
});

describe("toTaskTime", () => {
  it("SHOULD map the three kinds", () => {
    expect(
      toTaskTime(form({ timeChoice: "exact", timeText: "20:00" })),
    ).toEqual({
      kind: "EXACT",
      time: "20:00",
    });
    expect(
      toTaskTime(form({ period: "EVENING", timeChoice: "period" })),
    ).toEqual({ kind: "PERIOD", period: "EVENING" });
    expect(toTaskTime(form())).toEqual({ kind: "ANY" });
  });
});

describe("fromTask (edit)", () => {
  it("SHOULD read every kind back", () => {
    expect(fromTask(taskFixture(), today)).toMatchObject({
      frequency: "weekdays",
      timeChoice: "exact",
      timeText: "20:00",
      weekdays: [1, 3, 5],
      weeks: 1,
    });
    expect(
      fromTask(taskFixture({ frequency: { kind: "ONCE" } }), today).frequency,
    ).toBe("once");
    expect(
      fromTask(
        taskFixture({ frequency: { kind: "TIMES_PER_WEEK", timesPerWeek: 3 } }),
        today,
      ),
    ).toMatchObject({ frequency: "timesPerWeek", times: 3 });
    expect(
      fromTask(
        taskFixture({
          frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
          time: { kind: "PERIOD", period: "AFTERNOON" },
        }),
        today,
      ),
    ).toMatchObject({
      everyInterval: 3,
      everyUnit: "MONTH",
      frequency: "every",
      period: "AFTERNOON",
      timeChoice: "period",
    });
  });

  it("SHOULD read INTERVAL DAY 1 as Every day AND not expand it to seven weekdays", () => {
    const state = fromTask(
      taskFixture({
        frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
        time: { kind: "ANY" },
      }),
      today,
    );

    expect(state.frequency).toBe("daily");
    expect(state.weekdays).toHaveLength(1);
    expect(state.timeChoice).toBe("any");
  });

  it("SHOULD read every N days AND the stored dates, note AND assignees", () => {
    expect(
      fromTask(
        taskFixture({
          assigneeIds: ["u-2"],
          endDate: "2027-01-31",
          frequency: { interval: 2, kind: "INTERVAL", unit: "DAY" },
          notes: null,
        }),
        today,
      ),
    ).toMatchObject({
      assigneeIds: ["u-2"],
      endDate: "2027-01-31",
      everyInterval: 2,
      everyUnit: "DAY",
      frequency: "every",
      notes: "",
    });
  });
});

describe("taskFormErrors", () => {
  it("SHOULD accept the defaults WITH a name", () => {
    expect(isTaskFormValid(form())).toBe(true);
  });

  it("SHOULD refuse an empty OR too long name AND a long note", () => {
    expect(taskFormErrors(form({ name: " " })).name).toBe(true);
    expect(taskFormErrors(form({ name: "a".repeat(81) })).name).toBe(true);
    expect(taskFormErrors(form({ notes: "a".repeat(1001) })).notes).toBe(true);
  });

  it("SHOULD check the weekdays, the weeks, the interval limits AND the times a week", () => {
    expect(
      taskFormErrors(form({ frequency: "weekdays", weekdays: [] })).weekdays,
    ).toBe(true);
    expect(
      taskFormErrors(form({ frequency: "weekdays", weeks: 53 })).weeks,
    ).toBe(true);
    expect(
      taskFormErrors(
        form({ everyInterval: 25, everyUnit: "MONTH", frequency: "every" }),
      ).interval,
    ).toBe(true);
    expect(
      taskFormErrors(
        form({ everyInterval: 365, everyUnit: "DAY", frequency: "every" }),
      ).interval,
    ).toBe(false);
    expect(
      taskFormErrors(form({ frequency: "timesPerWeek", times: 7 })).times,
    ).toBe(true);
    expect(
      taskFormErrors(form({ frequency: "timesPerWeek", times: 6 })).times,
    ).toBe(false);
  });

  it("SHOULD check the time of day", () => {
    expect(
      taskFormErrors(form({ timeChoice: "exact", timeText: "24:00" })).time,
    ).toBe(true);
    expect(
      taskFormErrors(form({ timeChoice: "exact", timeText: "08:30" })).time,
    ).toBe(false);
    expect(taskFormErrors(form({ timeChoice: "period" })).time).toBe(false);
  });

  it("SHOULD check the dates: the range AND the end after the start, except for a one-time task", () => {
    expect(taskFormErrors(form({ startDate: "1999-12-31" })).dates).toBe(true);
    expect(taskFormErrors(form({ startDate: "2101-01-01" })).dates).toBe(true);
    expect(taskFormErrors(form({ endDate: "2026-12-20" })).dates).toBe(true);
    expect(taskFormErrors(form({ endDate: "2026-12-21" })).dates).toBe(false);
    expect(
      taskFormErrors(form({ endDate: "2026-12-20", frequency: "once" })).dates,
    ).toBe(false);
    expect(taskFormErrors(form({ startDate: "" })).dates).toBe(true);
  });
});

describe("toTaskInput", () => {
  it("SHOULD send trimmed text, the whole frequency AND time, AND the assignees of a family routine", () => {
    expect(
      toTaskInput(
        form({
          assigneeIds: ["u-1"],
          endDate: "2027-01-31",
          name: " Dishes ",
          notes: " ",
          timeChoice: "exact",
          timeText: "20:00",
        }),
        true,
      ),
    ).toEqual({
      assigneeIds: ["u-1"],
      endDate: "2027-01-31",
      frequency: { interval: 1, kind: "INTERVAL", unit: "DAY" },
      name: "Dishes",
      notes: null,
      startDate: today,
      stockMode: "AUTO",
      time: { kind: "EXACT", time: "20:00" },
      weight: 2,
    });
  });

  it("SHOULD send the weight of a family task AND none for a personal one (spec 176)", () => {
    expect(toTaskInput(form({ weight: 4 }), true).weight).toBe(4);
    expect(toTaskInput(form({ weight: 4 }), false)).not.toHaveProperty(
      "weight",
    );
  });

  it("SHOULD send no assignee on a personal routine AND no end date for a one-time task", () => {
    const input = toTaskInput(
      form({ assigneeIds: ["u-1"], endDate: "2027-01-31", frequency: "once" }),
      false,
    );

    expect(input.assigneeIds).toEqual([]);
    expect(input.endDate).toBeNull();
  });
});

describe("formatTimeInput", () => {
  it("SHOULD keep digits only AND put the colon after the hour", () => {
    expect(formatTimeInput("2")).toBe("2");
    expect(formatTimeInput("200")).toBe("20:0");
    expect(formatTimeInput("2000")).toBe("20:00");
    expect(formatTimeInput("20:0a0")).toBe("20:00");
    expect(formatTimeInput("123456")).toBe("12:34");
  });
});

describe("rotation (spec 175)", () => {
  function rotating(overrides: Partial<TaskFormState> = {}) {
    return form({
      assignMode: "ROTATION",
      rotationMemberIds: ["u-1", "u-2", "u-3"],
      rotationStartId: "u-2",
      rotationUnit: "WEEK",
      ...overrides,
    });
  }

  it("SHOULD default to ASSIGNEES with an empty rotation on the occurrence unit", () => {
    expect(defaultTaskForm(today)).toMatchObject({
      assignMode: "ASSIGNEES",
      rotationMemberIds: [],
      rotationStartId: "",
      rotationUnit: "OCCURRENCE",
    });
  });

  it("SHOULD flag fewer than 2 or more than 20 members AND a start outside the list", () => {
    expect(taskFormErrors(rotating()).rotation).toBe(false);
    expect(
      taskFormErrors(
        rotating({ rotationMemberIds: ["u-1"], rotationStartId: "u-1" }),
      ).rotation,
    ).toBe(true);
    expect(
      taskFormErrors(
        rotating({
          rotationMemberIds: Array.from({ length: 21 }, (_, i) => `u-${i}`),
          rotationStartId: "u-0",
        }),
      ).rotation,
    ).toBe(true);
    expect(taskFormErrors(rotating({ rotationStartId: "gone" })).rotation).toBe(
      true,
    );
    expect(isTaskFormValid(rotating({ rotationMemberIds: [] }))).toBe(false);
  });

  it("SHOULD NOT validate the rotation in People mode", () => {
    expect(taskFormErrors(form()).rotation).toBe(false);
  });

  it("SHOULD send the ordered members, the start AND no assignees in Rotation mode", () => {
    expect(toTaskInput(rotating({ assigneeIds: ["u-9"] }), true)).toMatchObject(
      {
        assigneeIds: [],
        rotation: {
          memberIds: ["u-1", "u-2", "u-3"],
          startMemberId: "u-2",
          unit: "WEEK",
        },
      },
    );
  });

  it("SHOULD send the week unit for a weekly goal", () => {
    expect(
      toTaskInput(
        rotating({ frequency: "timesPerWeek", rotationUnit: "MONTH" }),
        true,
      ).rotation?.unit,
    ).toBe("WEEK");
  });

  it("SHOULD send rotation null when an edit goes back to People", () => {
    const input = toTaskInput(form({ assigneeIds: ["u-1"] }), true, true);

    expect(input).toMatchObject({ assigneeIds: ["u-1"], rotation: null });
    expect(toTaskInput(form(), true, false)).not.toHaveProperty("rotation");
  });

  it("SHOULD send neither assignees nor rotation on a personal routine", () => {
    const input = toTaskInput(rotating(), false, true);

    expect(input.assigneeIds).toEqual([]);
    expect(input).not.toHaveProperty("rotation");
  });

  describe("fromTask", () => {
    const task = taskFixture({
      assigneeIds: [],
      assignmentMode: "ROTATION",
      rotation: {
        anchorDate: "2026-12-21",
        anchorPosition: 0,
        memberIds: ["u-1", "u-2", "u-3"],
        unit: "OCCURRENCE",
      },
    });

    it("SHOULD fill the rotation with today's person as the start", () => {
      expect(fromTask(task, "2026-12-23")).toMatchObject({
        assignMode: "ROTATION",
        rotationMemberIds: ["u-1", "u-2", "u-3"],
        rotationStartId: "u-2",
        rotationUnit: "OCCURRENCE",
      });
    });

    it("SHOULD keep today's person after the order changed (a pure reorder keeps who is next)", () => {
      const reordered = fromTask(task, "2026-12-23");

      expect(reordered.rotationStartId).toBe("u-2");
      expect(
        toTaskInput(
          { ...reordered, rotationMemberIds: ["u-3", "u-2", "u-1"] },
          true,
          true,
        ).rotation,
      ).toMatchObject({
        memberIds: ["u-3", "u-2", "u-1"],
        startMemberId: "u-2",
      });
    });

    it("SHOULD fall back to the member at the anchor position WHEN nothing is due any more", () => {
      const ended = { ...task, endDate: "2026-12-22" };

      expect(fromTask(ended, "2027-02-01").rotationStartId).toBe("u-1");
    });

    it("SHOULD leave an ASSIGNEES task in People mode", () => {
      expect(fromTask(taskFixture(), today)).toMatchObject({
        assignMode: "ASSIGNEES",
        rotationMemberIds: [],
      });
    });
  });
});

describe("weight (spec 176)", () => {
  it("SHOULD start at the default 2 AND read the stored weight on an edit", () => {
    expect(defaultTaskForm(today).weight).toBe(2);
    expect(fromTask(taskFixture({ weight: 5 }), today).weight).toBe(5);
  });
});

describe("formFromFrequencyTime (spec 184)", () => {
  it("SHOULD read the same form as an edit of a task with that frequency AND time", () => {
    const task = taskFixture({
      frequency: { interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [6] },
      time: { kind: "EXACT", time: "07:00" },
    });
    const fromEdit = fromTask(task, today);
    const fromTemplate = formFromFrequencyTime(
      task.frequency,
      task.time,
      today,
    );

    expect(fromTemplate).toMatchObject({
      frequency: "weekdays",
      timeChoice: "exact",
      timeText: "07:00",
      weekdays: [6],
      weeks: 2,
    });
    expect(toTaskFrequency(fromTemplate)).toEqual(toTaskFrequency(fromEdit));
    expect(toTaskTime(fromTemplate)).toEqual(toTaskTime(fromEdit));
  });

  it("SHOULD start from today's defaults for a monthly task", () => {
    expect(
      formFromFrequencyTime(
        { interval: 1, kind: "INTERVAL", unit: "MONTH" },
        { kind: "ANY" },
        today,
      ),
    ).toMatchObject({
      everyInterval: 1,
      everyUnit: "MONTH",
      frequency: "every",
      startDate: today,
    });
  });
});

describe("count from the last time done, room and maintenance (spec 185)", () => {
  const floating = {
    everyInterval: 3,
    everyUnit: "MONTH" as const,
    frequency: "every" as const,
    lastDoneBefore: "2026-08-12",
    scheduleMode: "FROM_LAST_DONE" as const,
  };

  it("SHOULD send the mode and the last time done AND no start date WHEN the task counts from the last time", () => {
    const body = toTaskInput(form(floating), false);

    expect(body).toEqual(
      expect.objectContaining({
        frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
        lastDoneBefore: "2026-08-12",
        scheduleMode: "FROM_LAST_DONE",
      }),
    );
    expect(body).not.toHaveProperty("startDate");
  });

  it("SHOULD send no last time done on a create WITHOUT one AND null on an edit that clears it", () => {
    const empty = form({ ...floating, lastDoneBefore: "" });

    expect(toTaskInput(empty, false)).not.toHaveProperty("lastDoneBefore");
    expect(
      toTaskInput(empty, false, false, { editing: true, wasFloating: true }),
    ).toEqual(expect.objectContaining({ lastDoneBefore: null }));
  });

  it("SHOULD send a calendar task WITH its start date AND say CALENDAR when an edit leaves the mode", () => {
    const calendar = form({ frequency: "every", startDate: "2027-01-15" });

    expect(toTaskInput(calendar, false)).toEqual(
      expect.objectContaining({ startDate: "2027-01-15" }),
    );
    expect(toTaskInput(calendar, false)).not.toHaveProperty("scheduleMode");
    expect(
      toTaskInput(calendar, false, false, { editing: true, wasFloating: true }),
    ).toEqual(
      expect.objectContaining({
        lastDoneBefore: null,
        scheduleMode: "CALENDAR",
        startDate: "2027-01-15",
      }),
    );
  });

  it("SHOULD model a floating week WITH no weekdays AND keep the chosen days for the calendar", () => {
    const week = form({
      frequency: "weekdays",
      scheduleMode: "FROM_LAST_DONE",
      weekdays: [2, 4],
      weeks: 2,
    });

    expect(toTaskFrequency(week)).toEqual({
      interval: 2,
      kind: "INTERVAL",
      unit: "WEEK",
      weekdays: [],
    });
    expect(toTaskFrequency({ ...week, scheduleMode: "CALENDAR" })).toEqual({
      interval: 2,
      kind: "INTERVAL",
      unit: "WEEK",
      weekdays: [2, 4],
    });
    expect(taskFormErrors({ ...week, weekdays: [] }, today).weekdays).toBe(
      false,
    );
  });

  it.each([
    ["daily", true],
    ["every", true],
    ["weekdays", true],
    ["once", false],
    ["timesPerWeek", false],
  ] as const)(
    "SHOULD say whether %s can count from the last time: %s",
    (frequency, expected) => {
      expect(canCountFromLastDone(form({ frequency }))).toBe(expected);
    },
  );

  it("SHOULD NOT treat a one-time task as counting from the last time even WITH the mode stored", () => {
    const body = toTaskInput(
      form({ frequency: "once", scheduleMode: "FROM_LAST_DONE" }),
      false,
    );

    expect(body).not.toHaveProperty("scheduleMode");
    expect(body).toHaveProperty("startDate");
  });

  it("SHOULD refuse a last time done after today OR more than ten years back", () => {
    expect(
      taskFormErrors(form({ ...floating, lastDoneBefore: "2026-12-22" }), today)
        .lastDone,
    ).toBe(true);
    expect(
      taskFormErrors(form({ ...floating, lastDoneBefore: "2016-12-20" }), today)
        .lastDone,
    ).toBe(true);
    expect(
      taskFormErrors(form({ ...floating, lastDoneBefore: "2016-12-21" }), today)
        .lastDone,
    ).toBe(false);
    expect(
      taskFormErrors(form({ ...floating, lastDoneBefore: today }), today)
        .lastDone,
    ).toBe(false);
    expect(
      taskFormErrors(form({ lastDoneBefore: "2030-01-01" }), today).lastDone,
    ).toBe(false);
  });

  it("SHOULD NOT check the start date WHEN the task counts from the last time", () => {
    expect(
      taskFormErrors(form({ ...floating, startDate: "" }), today).dates,
    ).toBe(false);
    expect(taskFormErrors(form({ startDate: "" }), today).dates).toBe(true);
  });

  it("SHOULD send the room (null clears it on an edit) AND only the stored maintenance choice", () => {
    expect(toTaskInput(form(), false)).not.toHaveProperty("roomId");
    expect(toTaskInput(form({ roomId: "room-1" }), false)).toEqual(
      expect.objectContaining({ roomId: "room-1" }),
    );
    expect(
      toTaskInput(form(), false, false, { editing: true, wasFloating: false }),
    ).toEqual(expect.objectContaining({ roomId: null }));
    expect(toTaskInput(form(), false)).not.toHaveProperty("maintenance");
    expect(
      toTaskInput(form({ maintenance: true, maintenanceTouched: true }), false),
    ).toEqual(expect.objectContaining({ maintenance: true }));
    expect(
      toTaskInput(form({ maintenance: null, maintenanceTouched: true }), false),
    ).toEqual(expect.objectContaining({ maintenance: null }));
  });

  it("SHOULD compute the effective maintenance from the rule AND let a stored choice win", () => {
    expect(effectiveMaintenance(form())).toBe(false);
    expect(
      effectiveMaintenance(form({ everyUnit: "MONTH", frequency: "every" })),
    ).toBe(true);
    expect(effectiveMaintenance(form(floating))).toBe(true);
    expect(
      effectiveMaintenance(form({ ...floating, maintenance: false })),
    ).toBe(false);
    expect(effectiveMaintenance(form({ maintenance: true }))).toBe(true);
  });

  it("SHOULD read the room, the mode, the last time and the stored maintenance back on an edit", () => {
    const task = taskFixture({
      frequency: { interval: 2, kind: "INTERVAL", unit: "WEEK", weekdays: [] },
      lastDoneBefore: "2026-08-12",
      maintenance: { automatic: false, value: false },
      roomId: "room-1",
      scheduleMode: "FROM_LAST_DONE",
    });
    const state = fromTask(task, today);

    expect(state).toEqual(
      expect.objectContaining({
        frequency: "weekdays",
        lastDoneBefore: "2026-08-12",
        maintenance: false,
        maintenanceTouched: false,
        roomId: "room-1",
        scheduleMode: "FROM_LAST_DONE",
        weeks: 2,
      }),
    );
    expect(state.weekdays.length).toBe(1);
    expect(
      fromTask(
        taskFixture({ maintenance: { automatic: true, value: true } }),
        today,
      ).maintenance,
    ).toBeNull();
  });
});

describe("stock fields (spec 186)", () => {
  const link = {
    description: "Dog food",
    displayUnit: "g" as const,
    forecastEmptyDate: null,
    itemId: "item-1",
    paused: false,
    quantityText: "200",
    stockQuantity: 1.2,
    unit: "kilogram" as const,
  };

  it("SHOULD send the mode always AND no list WHEN the form never touched it", () => {
    const input = toTaskInput(
      form({ stockItems: [link], stockMode: "ASK" }),
      true,
      false,
      { editing: true, wasFloating: false },
    );

    expect(input.stockMode).toBe("ASK");
    expect(input).not.toHaveProperty("stockItems");
  });

  it("SHOULD send the list in storage units WHEN touched AND [] WHEN the last link was removed", () => {
    expect(
      toTaskInput(form({ stockItems: [link], stockTouched: true }), true)
        .stockItems,
    ).toEqual([{ itemId: "item-1", quantity: 0.2 }]);
    expect(
      toTaskInput(form({ stockItems: [], stockTouched: true }), true, false, {
        editing: true,
        wasFloating: false,
      }).stockItems,
    ).toEqual([]);
  });

  it("SHOULD send no list on a create without links", () => {
    expect(
      toTaskInput(form({ stockItems: [], stockTouched: true }), true),
    ).not.toHaveProperty("stockItems");
  });

  it("SHOULD read the stored links AND the mode back into the form", () => {
    const state = fromTask(
      taskFixture({
        stockItems: [
          {
            description: "Dog food",
            forecastEmptyDate: "2026-12-30",
            itemId: "item-1",
            quantity: 0.2,
            state: "OK",
            stockQuantity: 1.2,
            timesLeft: 6,
            unit: "kilogram",
          },
        ],
        stockMode: "ASK",
      }),
      today,
    );

    expect(state.stockMode).toBe("ASK");
    expect(state.stockTouched).toBe(false);
    expect(state.stockItems).toEqual([
      expect.objectContaining({
        displayUnit: "g",
        forecastEmptyDate: "2026-12-30",
        quantityText: "200",
      }),
    ]);
  });
});

describe("expense plan (spec 188)", () => {
  const plan = {
    ...defaultTaskForm(today).plan,
    categoryId: "cat-1",
    on: true,
    sourceId: "acc-1",
    touched: true,
    valueCents: 35000,
  };

  it("SHOULD show the card for the repeats that can carry a plan", () => {
    expect(planShown(form({ frequency: "daily" }))).toBe(true);
    expect(planShown(form({ everyUnit: "MONTH", frequency: "every" }))).toBe(
      true,
    );
    expect(planShown(form({ frequency: "weekdays", weekdays: [3] }))).toBe(
      true,
    );
  });

  it("SHOULD hide the card for a one-time task, a weekly goal AND a weekly repeat with two days", () => {
    expect(planShown(form({ frequency: "once" }))).toBe(false);
    expect(planShown(form({ frequency: "timesPerWeek" }))).toBe(false);
    expect(planShown(form({ frequency: "weekdays", weekdays: [1, 3] }))).toBe(
      false,
    );
  });

  it("SHOULD keep the card for a task with an active plan even WHEN the repeat cannot carry one", () => {
    expect(
      planShown(
        form({ frequency: "once", plan: { ...plan, hadActive: true } }),
      ),
    ).toBe(true);
  });

  it("SHOULD send the plan in minor units WHEN the card is on AND touched", () => {
    expect(toTaskInput(form({ plan }), false).expensePlan).toMatchObject({
      accountId: "acc-1",
      categoryId: "cat-1",
      description: "Dishes",
      value: 35000,
    });
  });

  it("SHOULD send no plan WHEN the card is untouched OR hidden", () => {
    expect(
      toTaskInput(form({ plan: { ...plan, touched: false } }), false),
    ).not.toHaveProperty("expensePlan");
    expect(
      toTaskInput(form({ frequency: "once", plan }), false),
    ).not.toHaveProperty("expensePlan");
  });

  it("SHOULD send null WHEN an active plan is switched off", () => {
    expect(
      toTaskInput(
        form({ plan: { ...plan, hadActive: true, on: false } }),
        false,
      ).expensePlan,
    ).toBeNull();
  });

  it("SHOULD refuse to save a plan that is on without a value, a category or a source", () => {
    expect(
      taskFormErrors(form({ plan: { ...plan, valueCents: 0 } }), today)
        .expensePlan,
    ).toBe(true);
    expect(taskFormErrors(form({ plan }), today).expensePlan).toBe(false);
    expect(
      isTaskFormValid(form({ plan: { ...plan, sourceId: "" } }), today),
    ).toBe(false);
  });

  it("SHOULD read the stored plan of a task back into the card", () => {
    const stored = taskFixture({
      expensePlan: {
        accountId: "acc-1",
        categoryId: "cat-1",
        creditCardId: null,
        currency: "BRL",
        description: "Take out the trash",
        endedReason: null,
        nextDate: "2027-01-01",
        notes: null,
        recurrenceId: "rec-1",
        status: "ACTIVE",
        tagIds: [],
        value: 1000,
      },
    });

    expect(fromTask(stored, today).plan).toMatchObject({
      hadActive: true,
      on: true,
      touched: false,
      valueCents: 1000,
    });
  });
});

describe("quantity goal (spec 191)", () => {
  function goalForm(values: Partial<TaskFormState> = {}): TaskFormState {
    return {
      ...defaultTaskForm("2026-12-21"),
      goalAmount: "8",
      goalOn: true,
      name: "Water",
      ...values,
    };
  }

  it("SHOULD send the goal of a personal task AND nothing for a family one", () => {
    expect(toTaskInput(goalForm(), false).goal).toEqual({
      amount: 8,
      step: 1,
      unit: "GLASSES",
    });
    expect(toTaskInput(goalForm(), true).goal).toBeUndefined();
  });

  it("SHOULD read a decimal comma AND send the label only for a custom unit", () => {
    expect(
      toTaskInput(
        goalForm({ goalAmount: "2,5", goalStep: "0,5", goalUnit: "KM" }),
        false,
      ).goal,
    ).toEqual({ amount: 2.5, step: 0.5, unit: "KM" });
    expect(
      toTaskInput(
        goalForm({ goalUnit: "CUSTOM", goalUnitLabel: " laps " }),
        false,
      ).goal,
    ).toEqual({ amount: 8, step: 1, unit: "CUSTOM", unitLabel: "laps" });
  });

  it("SHOULD send goal null on an edit that switched it off AND nothing on a create", () => {
    expect(
      toTaskInput(goalForm({ goalHad: true, goalOn: false }), false).goal,
    ).toBeNull();
    expect(
      toTaskInput(goalForm({ goalOn: false }), false).goal,
    ).toBeUndefined();
  });

  it("SHOULD be invalid with decimals on a whole unit, a custom unit without a name OR a refused frequency", () => {
    expect(taskFormErrors(goalForm({ goalAmount: "1.5" })).goal).toBe(true);
    expect(taskFormErrors(goalForm({ goalUnit: "CUSTOM" })).goal).toBe(true);
    expect(taskFormErrors(goalForm({ frequency: "once" })).goal).toBe(true);
    expect(taskFormErrors(goalForm({ frequency: "timesPerWeek" })).goal).toBe(
      true,
    );
    expect(taskFormErrors(goalForm()).goal).toBe(false);
    expect(
      taskFormErrors(goalForm({ goalAmount: "bad", goalOn: false })).goal,
    ).toBe(false);
  });

  it("SHOULD say why an amount is refused", () => {
    expect(goalAmountError(goalForm({ goalAmount: "1,5" }), "goalAmount")).toBe(
      "SCALE",
    );
    expect(goalAmountError(goalForm({ goalAmount: "0" }), "goalAmount")).toBe(
      "RANGE",
    );
    expect(goalAmountError(goalForm({ goalAmount: "" }), "goalAmount")).toBe(
      null,
    );
  });

  it("SHOULD read the goal of a stored task back into the form", () => {
    const form = fromTask(
      {
        ...taskFixture(),
        goal: { amount: 2.5, step: 0.5, unit: "KM" },
      },
      "2026-12-21",
    );

    expect(form).toMatchObject({
      goalAmount: "2.5",
      goalHad: true,
      goalOn: true,
      goalStep: "0.5",
      goalUnit: "KM",
    });
  });
});
