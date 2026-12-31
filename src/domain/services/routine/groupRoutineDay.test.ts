import {
  RoutineDay,
  RoutineOccurrence,
  RoutineTaskMark,
  TaskTime,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { groupRoutineDay, nameKey, routineIsMine } from "./groupRoutineDay";

const ME = "u-me";
const MARINA = "u-marina";

function dayOf(overrides: Partial<RoutineDay> = {}): RoutineDay {
  return {
    date: "2026-12-21",
    items: [],
    previous: [],
    previousTotal: 0,
    rooms: [],
    routines: {
      "r-family": {
        color: "#0E6B4F",
        icon: "home",
        name: "House",
        owner: { id: "f-1", name: "Family One", type: OwnerType.FAMILY },
        readOnly: false,
      },
      "r-personal": {
        color: "#4F5BD5",
        icon: "run",
        name: "Workout",
        owner: { id: ME, name: "", type: OwnerType.USER },
        readOnly: false,
      },
    },
    summary: {
      done: 0,
      due: 0,
      incomingRequests: 0,
      maintenanceOverdue: 0,
      myOverdue: 0,
      skipped: 0,
    },
    today: "2026-12-21",
    upcoming: [],
    weekGoals: [],
    ...overrides,
  };
}

function mark(
  status: "DONE" | "SKIPPED",
  markedAt = "2026-12-21T10:00:00Z",
): RoutineTaskMark {
  return {
    doneById: status === "DONE" ? ME : null,
    doneOn: "2026-12-21",
    id: `mark-${markedAt}`,
    markedAt,
    markedById: ME,
    note: null,
    skipReason: null,
    skipReasonKey: null,
    status,
    turnUserId: null,
    weight: null,
  };
}

function occurrence(
  taskId: string,
  overrides: Partial<RoutineOccurrence> & {
    assigneeIds?: string[];
    name?: string;
    time?: TaskTime;
  } = {},
): RoutineOccurrence {
  const { assigneeIds, name, time, ...rest } = overrides;

  return {
    canRequest: false,
    dueDate: "2026-12-21",
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: assigneeIds?.length === 1 ? assigneeIds[0] : null,
    request: null,
    roomId: null,
    routineId: "r-family",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: assigneeIds ?? [],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "INTERVAL",
      name: name ?? taskId,
      rotationNext: null,
      rotationUnit: null,
      time: time ?? { kind: "ANY" },
      weight: 2,
    },
    taskId,
    turnUserId: null,
    week: null,
    ...rest,
  };
}

const members = [
  { id: ME, name: "Ana" },
  { id: MARINA, name: "Marina" },
];

function group(day: RoutineDay, extra: Record<string, unknown> = {}) {
  return groupRoutineDay({
    day,
    group: "PERIOD",
    meId: ME,
    members,
    onlyMine: false,
    ...extra,
  });
}

describe("by period", () => {
  it("SHOULD group by the period of the time AND hide empty sections", () => {
    const result = group(
      dayOf({
        items: [
          occurrence("any"),
          occurrence("exact-pm", { time: { kind: "EXACT", time: "15:00" } }),
          occurrence("morning", {
            time: { kind: "PERIOD", period: "MORNING" },
          }),
        ],
      }),
    );

    expect(result.sections.map((section) => section.key)).toEqual([
      "MORNING",
      "AFTERNOON",
      "ANY",
    ]);
  });

  it("SHOULD order EXACT by time, then PERIOD, then ANY, then names without accents", () => {
    const result = group(
      dayOf({
        items: [
          occurrence("a", { name: "Água", time: { kind: "ANY" } }),
          occurrence("b", { name: "Zebra", time: { kind: "ANY" } }),
          occurrence("c", {
            name: "Late",
            time: { kind: "EXACT", time: "19:00" },
          }),
          occurrence("d", {
            name: "Early",
            time: { kind: "EXACT", time: "13:00" },
          }),
          occurrence("e", {
            name: "Evening",
            time: { kind: "PERIOD", period: "EVENING" },
          }),
        ],
      }),
    );
    const names = result.sections.flatMap((section) =>
      section.occurrences.map((item) => item.task.name),
    );

    expect(names).toEqual(["Early", "Late", "Evening", "Água", "Zebra"]);
  });

  it("SHOULD order the previous days of the same date by the day order", () => {
    const result = group(
      dayOf({
        previous: [
          occurrence("b", { dueDate: "2026-12-20", name: "B" }),
          occurrence("a", { dueDate: "2026-12-20", name: "A" }),
        ],
      }),
    );

    expect(result.previous.map((item) => item.taskId)).toEqual(["a", "b"]);
  });

  it("SHOULD keep the previous days apart, ordered by due date", () => {
    const result = group(
      dayOf({
        previous: [
          occurrence("b", { dueDate: "2026-12-20" }),
          occurrence("a", { dueDate: "2026-12-18" }),
        ],
      }),
    );

    expect(result.previous.map((item) => item.taskId)).toEqual(["a", "b"]);
    expect(result.sections).toEqual([]);
  });

  it("SHOULD list only OVERDUE in the previous days: a MISSED one from a stale cache, or one that turned missed at midnight, leaves (spec 179)", () => {
    const result = group(
      dayOf({
        previous: [
          occurrence("keep", { dueDate: "2026-12-20", state: "OVERDUE" }),
          occurrence("stale", { dueDate: "2026-12-19", state: "MISSED" }),
          occurrence("flip", {
            dueDate: "2026-12-20",
            missedOn: "2026-12-21",
            state: "OVERDUE",
          }),
        ],
      }),
      { clock: { minutes: 60, today: "2026-12-21" } },
    );

    expect(result.previous.map((item) => item.taskId)).toEqual(["keep"]);
  });

  it("SHOULD move marked items to done (latest first) AND count progress without the skipped", () => {
    const result = group(
      dayOf({
        items: [
          occurrence("pending"),
          occurrence("done-old", {
            mark: mark("DONE", "2026-12-21T08:00:00Z"),
            state: "DONE",
          }),
          occurrence("done-new", {
            mark: mark("DONE", "2026-12-21T09:00:00Z"),
            state: "DONE",
          }),
          occurrence("skipped", {
            mark: mark("SKIPPED", "2026-12-21T07:00:00Z"),
            state: "SKIPPED",
          }),
        ],
      }),
    );

    expect(result.done.map((item) => item.taskId)).toEqual([
      "done-new",
      "done-old",
      "skipped",
    ]);
    expect(result.progress).toEqual({ done: 2, skipped: 1, total: 3 });
  });

  it("SHOULD not count previous days or marks ahead in the progress", () => {
    const result = group(
      dayOf({
        previous: [occurrence("old", { dueDate: "2026-12-19" })],
        upcoming: [occurrence("later", { dueDate: "2026-12-23" })],
      }),
    );

    expect(result.progress).toEqual({ done: 0, skipped: 0, total: 0 });
    expect(result.next).toHaveLength(1);
  });

  it("SHOULD drop a marked occurrence from the previous AND next lists, AND an undone week goal", () => {
    const result = group(
      dayOf({
        previous: [occurrence("a", { mark: mark("DONE"), state: "DONE" })],
        upcoming: [occurrence("b", { mark: mark("DONE"), state: "DONE" })],
        weekGoals: [occurrence("c")],
      }),
    );

    expect(result.previous).toEqual([]);
    expect(result.next).toEqual([]);
    expect(result.weekGoals).toEqual([]);
  });

  it("SHOULD pass the week goals through the filters", () => {
    const result = group(
      dayOf({
        weekGoals: [
          occurrence("goal", {
            assigneeIds: [MARINA],
            dueDate: "2026-12-21",
            mark: mark("DONE"),
          }),
        ],
      }),
      { onlyMine: true },
    );

    expect(result.weekGoals).toEqual([]);
  });
});

describe("by person", () => {
  it("SHOULD repeat a two-assignee task in each section AND put previous items first", () => {
    const result = group(
      dayOf({
        items: [occurrence("both", { assigneeIds: [ME, MARINA] })],
        previous: [
          occurrence("old", { assigneeIds: [MARINA], dueDate: "2026-12-19" }),
        ],
      }),
      { group: "PERSON" },
    );

    expect(result.previous).toEqual([]);
    expect(
      result.sections.map((section) => [
        section.key,
        section.occurrences.map((item) => item.taskId),
      ]),
    ).toEqual([
      ["ME", ["both"]],
      [MARINA, ["old", "both"]],
    ]);
  });

  it("SHOULD put personal tasks under me, any-member tasks last AND unknown people before them", () => {
    const result = group(
      dayOf({
        items: [
          occurrence("mine", { routineId: "r-personal" }),
          occurrence("anyone"),
          occurrence("ghost", { assigneeIds: ["u-gone"] }),
        ],
      }),
      { group: "PERSON" },
    );

    expect(result.sections.map((section) => section.key)).toEqual([
      "ME",
      "u-gone",
      "ANY_MEMBER",
    ]);
  });
});

describe("filters", () => {
  const day = dayOf({
    items: [
      occurrence("mine", { assigneeIds: [ME] }),
      occurrence("hers", { assigneeIds: [MARINA] }),
      occurrence("anyone"),
      occurrence("personal", { routineId: "r-personal" }),
    ],
  });
  function keys(result: ReturnType<typeof group>) {
    return result.sections
      .flatMap((section) => section.occurrences)
      .map((item) => item.taskId)
      .sort();
  }

  it("SHOULD keep mine, any-member and personal tasks with only mine", () => {
    expect(keys(group(day, { onlyMine: true }))).toEqual([
      "anyone",
      "mine",
      "personal",
    ]);
  });

  it("SHOULD keep every task with only mine off", () => {
    expect(keys(group(day))).toHaveLength(4);
  });

  it("SHOULD filter by the owner id", () => {
    expect(keys(group(day, { ownerId: ME }))).toEqual(["personal"]);
    expect(keys(group(day, { ownerId: "f-1" }))).toEqual([
      "anyone",
      "hers",
      "mine",
    ]);
  });
});

describe("ties AND unknown routines", () => {
  function order(items: RoutineOccurrence[]) {
    const result = group(dayOf({ items }));

    return result.sections.flatMap((section) =>
      section.occurrences.map((item) => item.taskId),
    );
  }

  it("SHOULD break a tie by routine name, then task name, then task id", () => {
    expect(
      order([
        occurrence("t2", { name: "Same" }),
        occurrence("t1", { name: "Same" }),
        occurrence("t3", { name: "Other" }),
        occurrence("t4", { name: "Zed", routineId: "r-personal" }),
      ]),
    ).toEqual(["t3", "t1", "t2", "t4"]);
  });

  it("SHOULD sort an occurrence of an unknown routine as an empty name", () => {
    expect(
      order([
        occurrence("known"),
        occurrence("ghost", { routineId: "r-gone" }),
      ]),
    ).toEqual(["ghost", "known"]);
    expect(
      order([
        occurrence("ghost", { routineId: "r-gone" }),
        occurrence("known"),
      ]),
    ).toEqual(["ghost", "known"]);
    expect(
      order([
        occurrence("g2", { routineId: "r-gone" }),
        occurrence("g1", { routineId: "r-gone" }),
      ]),
    ).toEqual(["g1", "g2"]);
  });

  it("SHOULD hide an occurrence of an unknown routine WHEN filtering by owner OR only mine", () => {
    const day = dayOf({
      items: [
        occurrence("ghost", { assigneeIds: [MARINA], routineId: "r-gone" }),
      ],
    });

    expect(group(day, { ownerId: "f-1" }).sections).toEqual([]);
    expect(group(day, { onlyMine: true }).sections).toEqual([]);
  });

  it("SHOULD group an occurrence of an unknown routine by its assignees", () => {
    const result = group(
      dayOf({
        items: [
          occurrence("ghost", { assigneeIds: [ME], routineId: "r-gone" }),
        ],
      }),
      { group: "PERSON" },
    );

    expect(result.sections.map((section) => section.key)).toEqual(["ME"]);
  });
});

describe("groupRoutineDay rotation (spec 175)", () => {
  function rotating(taskId: string, turn: null | string, dueDate?: string) {
    const base = occurrence(taskId, dueDate ? { dueDate } : {});

    return {
      ...base,
      ownerUserId: turn,
      task: { ...base.task, assignmentMode: "ROTATION" as const },
      turnUserId: turn,
    };
  }

  const day = dayOf({
    items: [
      rotating("mine", ME),
      rotating("hers", MARINA),
      rotating("former", null),
      occurrence("two", { assigneeIds: [ME, MARINA] }),
    ],
    previous: [rotating("prev-hers", MARINA, "2026-12-20")],
    upcoming: [rotating("next-hers", MARINA, "2026-12-22")],
  });

  function sectionsOf(extra: Record<string, unknown> = {}) {
    return Object.fromEntries(
      groupRoutineDay({
        day,
        group: "PERSON",
        meId: ME,
        members,
        onlyMine: false,
        ...extra,
      }).sections.map((section) => [
        section.key,
        section.occurrences.map((item) => item.taskId),
      ]),
    );
  }

  it("SHOULD put a rotation occurrence only in the section of its turn person", () => {
    const sections = sectionsOf();

    expect(sections.ME).toEqual(["mine", "two"]);
    expect(sections[MARINA]).toEqual(expect.arrayContaining(["hers", "two"]));
    expect(sections[MARINA]).not.toContain("mine");
  });

  it("SHOULD put a null turn on a rotation task in any member", () => {
    expect(sectionsOf().ANY_MEMBER).toEqual(["former"]);
  });

  it("SHOULD hide the other person's rotation with only mine, also in previous and next days", () => {
    const grouped = groupRoutineDay({
      day,
      group: "PERIOD",
      meId: ME,
      members,
      onlyMine: true,
    });

    expect(
      grouped.sections
        .flatMap((s) => s.occurrences)
        .map((o) => o.taskId)
        .sort(),
    ).toEqual(["mine", "two"]);
    expect(grouped.previous).toEqual([]);
    expect(grouped.next).toEqual([]);
  });

  it("SHOULD show the other person's previous and next rotation days when only mine is off", () => {
    const grouped = groupRoutineDay({
      day,
      group: "PERIOD",
      meId: ME,
      members,
      onlyMine: false,
    });

    expect(grouped.previous.map((o) => o.taskId)).toEqual(["prev-hers"]);
    expect(grouped.next.map((o) => o.taskId)).toEqual(["next-hers"]);
  });

  it("SHOULD filter week goals by the turn too", () => {
    const withGoals = dayOf({
      weekGoals: [
        { ...rotating("goal-hers", MARINA), mark: mark("DONE") },
        { ...rotating("goal-mine", ME), mark: mark("DONE") },
      ],
    });
    const grouped = groupRoutineDay({
      day: withGoals,
      group: "PERIOD",
      meId: ME,
      members,
      onlyMine: true,
    });

    expect(grouped.weekGoals.map((o) => o.taskId)).toEqual(["goal-mine"]);
  });
});

describe("nameKey", () => {
  it("SHOULD ignore accents and case", () => {
    expect(nameKey("Água Fria")).toBe("agua fria");
  });
});

describe("groupRoutineDay owners (spec 177)", () => {
  const override = {
    changedById: MARINA,
    previousUserId: MARINA,
    source: "DIRECT" as const,
    userId: ME,
  };

  it("SHOULD group a single-assignee task with an override under the new owner", () => {
    const row = occurrence("moved", {
      assigneeIds: [MARINA],
      override,
      ownerUserId: ME,
    });
    const result = group(dayOf({ items: [row] }), { group: "PERSON" });

    expect(result.sections.map((section) => section.key)).toEqual(["ME"]);
  });

  it("SHOULD keep Only mine on the owner after an override", () => {
    const moved = occurrence("moved", {
      assigneeIds: [MARINA],
      override,
      ownerUserId: ME,
    });
    const lost = occurrence("lost", {
      assigneeIds: [ME],
      ownerUserId: MARINA,
    });
    const result = group(dayOf({ items: [moved, lost] }), { onlyMine: true });

    expect(
      result.sections.flatMap((section) =>
        section.occurrences.map((item) => item.taskId),
      ),
    ).toEqual(["moved"]);
  });

  it("SHOULD not move a row for an incoming request", () => {
    const row = occurrence("asked", {
      assigneeIds: [MARINA],
      ownerUserId: MARINA,
    });
    const result = group(dayOf({ items: [row] }), { group: "PERSON" });

    expect(result.sections.map((section) => section.key)).toEqual([MARINA]);
  });
});

// Spec 181: the same table as the API `OnlyMine`, so the Home card and Today never disagree.
describe("routineIsMine (spec 181)", () => {
  function task(
    assigneeIds: string[],
    assignmentMode: "ASSIGNEES" | "ROTATION" = "ASSIGNEES",
  ) {
    return { assigneeIds, assignmentMode };
  }
  const family = { meId: "me", personal: false };

  it.each([
    ["personal routine", null, task([]), { meId: "me", personal: true }, true],
    [
      "personal routine even with another assignee",
      null,
      task(["x"]),
      { meId: "me", personal: true },
      true,
    ],
    ["owner is me", "me", task(["me"]), family, true],
    ["owner is someone else", "x", task(["me", "x"]), family, false],
    ["override away from me", "x", task(["me"]), family, false],
    ["override to me", "me", task(["x"]), family, true],
    ["rotation turn is mine", "me", task([], "ROTATION"), family, true],
    ["rotation turn is not mine", "x", task([], "ROTATION"), family, false],
    ["rotation without a turn", null, task([], "ROTATION"), family, false],
    ["family any member", null, task([]), family, true],
    ["several assignees with me", null, task(["x", "me"]), family, true],
    ["several assignees without me", null, task(["x", "y"]), family, false],
  ])("SHOULD decide %s", (_name, ownerUserId, taskInput, context, expected) => {
    expect(routineIsMine({ ownerUserId, task: taskInput }, context)).toBe(
      expected,
    );
  });
});

describe("by room (spec 185)", () => {
  const kitchen = {
    color: "#C2410C",
    icon: "silverware-fork-knife",
    id: "room-kitchen",
    name: "Kitchen",
    position: 0,
  };
  const bath = {
    color: "#0E7490",
    icon: "shower",
    id: "room-bath",
    name: "Bathroom",
    position: 1,
  };
  const garage = {
    color: "#475467",
    icon: "garage",
    id: "room-garage",
    name: "Garage",
    position: 2,
  };

  function byRoom(day: RoutineDay, extra: Record<string, unknown> = {}) {
    return group(day, { group: "ROOM", ...extra });
  }

  it("SHOULD list the rooms by position, then No room last, with the open ones before the done ones", () => {
    const result = byRoom(
      dayOf({
        // The API sends the rooms by position; the groups follow `position`, not the array order.
        items: [
          occurrence("loose"),
          occurrence("bath-open", { roomId: bath.id }),
          occurrence("kitchen-done", {
            mark: mark("DONE"),
            roomId: kitchen.id,
            state: "DONE",
          }),
          occurrence("kitchen-open", { roomId: kitchen.id }),
        ],
        rooms: [bath, kitchen],
      }),
    );

    expect(result.sections).toEqual([]);
    expect(result.previous).toEqual([]);
    expect(
      result.roomGroups.map((item) => [
        item.key,
        item.items.map((row) => row.taskId),
        item.done,
        item.total,
      ]),
    ).toEqual([
      ["room-kitchen", ["kitchen-open", "kitchen-done"], 1, 2],
      ["room-bath", ["bath-open"], 0, 1],
      ["NONE", ["loose"], 0, 1],
    ]);
    expect(result.roomGroups[0].room).toEqual(kitchen);
    expect(result.roomGroups[2].room).toBeNull();
  });

  it("SHOULD never show an empty room, nor No room without a loose task", () => {
    const result = byRoom(
      dayOf({
        items: [occurrence("a", { roomId: garage.id })],
        rooms: [kitchen, bath, garage],
      }),
    );

    expect(result.roomGroups.map((item) => item.key)).toEqual(["room-garage"]);
  });

  it("SHOULD keep the 174 order inside a group (EXACT time before ANY) AND put the previous days first in their room", () => {
    const result = byRoom(
      dayOf({
        items: [
          occurrence("any", { roomId: kitchen.id }),
          occurrence("exact", {
            roomId: kitchen.id,
            time: { kind: "EXACT", time: "08:00" },
          }),
        ],
        previous: [
          occurrence("old", { dueDate: "2026-12-19", roomId: kitchen.id }),
        ],
        rooms: [kitchen],
      }),
    );

    expect(result.roomGroups[0].items.map((item) => item.taskId)).toEqual([
      "old",
      "exact",
      "any",
    ]);
  });

  it("SHOULD leave a skipped task out of the total AND count only the done ones as done", () => {
    const result = byRoom(
      dayOf({
        items: [
          occurrence("done", {
            mark: mark("DONE"),
            roomId: kitchen.id,
            state: "DONE",
          }),
          occurrence("skipped", {
            mark: mark("SKIPPED"),
            roomId: kitchen.id,
            state: "SKIPPED",
          }),
          occurrence("open", { roomId: kitchen.id }),
        ],
        rooms: [kitchen],
      }),
    );

    expect(result.roomGroups[0]).toMatchObject({ done: 1, total: 2 });
  });

  it("SHOULD still apply Only mine AND the owner filter", () => {
    const day = dayOf({
      items: [
        occurrence("mine", { assigneeIds: [ME], roomId: kitchen.id }),
        occurrence("hers", { assigneeIds: [MARINA], roomId: kitchen.id }),
        occurrence("personal", {
          roomId: bath.id,
          routineId: "r-personal",
        }),
      ],
      rooms: [kitchen, bath],
    });

    expect(
      byRoom(day, { onlyMine: true }).roomGroups.map((item) =>
        item.items.map((row) => row.taskId),
      ),
    ).toEqual([["mine"], ["personal"]]);
    expect(
      byRoom(day, { ownerId: ME }).roomGroups.map((item) => item.key),
    ).toEqual(["room-bath"]);
  });

  it("SHOULD put a task of a room that is not in the rooms list under No room", () => {
    const result = byRoom(
      dayOf({ items: [occurrence("ghost", { roomId: "room-gone" })] }),
    );

    expect(result.roomGroups.map((item) => item.key)).toEqual(["NONE"]);
  });

  it("SHOULD leave the room groups empty by period AND by person", () => {
    const day = dayOf({ items: [occurrence("a", { roomId: kitchen.id })] });

    expect(group(day).roomGroups).toEqual([]);
    expect(group(day, { group: "PERSON" }).roomGroups).toEqual([]);
  });
});
