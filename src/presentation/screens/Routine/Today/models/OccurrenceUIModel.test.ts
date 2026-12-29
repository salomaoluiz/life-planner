import {
  RoutineDay,
  RoutineOccurrence,
  RoutineTaskMark,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import enUS from "@presentation/i18n/translations/en-US";
import ptBR from "@presentation/i18n/translations/pt-BR";

import { toOccurrenceUIModel } from "./OccurrenceUIModel";

const clock = { minutes: 13 * 60, today: "2026-12-21" };
const members = new Map([
  ["u-2", { name: "Marina" }],
  ["u-3", { name: "Caio" }],
]);

// A tiny translator over the real files, so the lines are read in both languages.
function translatorOf(table: Record<string, unknown>) {
  return (key: string, params?: Record<string, unknown>) => {
    const value = key
      .split(".")
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown>)?.[part],
        table,
      );

    return String(value ?? key).replace(/{{(\w+)}}/g, (_, name: string) =>
      String(params?.[name]),
    );
  };
}

const tEn = translatorOf({ routines: enUS.translation.routines });
const tPt = translatorOf({ routines: ptBR.translation.routines });

const day: RoutineDay = {
  date: "2026-12-21",
  items: [],
  previous: [],
  routines: {
    "r-archived": {
      color: "#0E6B4F",
      icon: "home",
      name: "Old",
      owner: { id: "f-2", name: "Old Family", type: OwnerType.FAMILY },
      readOnly: true,
    },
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
      owner: { id: "u-1", name: "", type: OwnerType.USER },
      readOnly: false,
    },
  },
  summary: { done: 0, due: 0, skipped: 0 },
  today: "2026-12-21",
  upcoming: [],
  weekGoals: [],
};

function build(
  value: RoutineOccurrence,
  t = tEn,
  extra: Record<string, unknown> = {},
) {
  return toOccurrenceUIModel({
    clock,
    day,
    languageTag: "en-US",
    meId: "u-1",
    members,
    occurrence: value,
    t: t as never,
    timeZone: "UTC",
    ...extra,
  });
}

function mark(overrides: Partial<RoutineTaskMark> = {}): RoutineTaskMark {
  return {
    doneById: "u-1",
    doneOn: "2026-12-21",
    id: "m-1",
    markedAt: "2026-12-21T11:10:00Z",
    markedById: "u-1",
    skipReason: null,
    skipReasonKey: null,
    status: "DONE",
    ...overrides,
  };
}

function occurrence(
  overrides: Partial<RoutineOccurrence> = {},
): RoutineOccurrence {
  return {
    dueDate: "2026-12-21",
    mark: null,
    routineId: "r-family",
    state: "PENDING",
    task: {
      assigneeIds: ["u-1"],
      frequencyKind: "INTERVAL",
      name: "Dishes",
      time: { kind: "EXACT", time: "20:00" },
    },
    taskId: "t-1",
    week: null,
    ...overrides,
  };
}

describe("meta line (FR 27)", () => {
  it("SHOULD read routine · exact time for an open occurrence", () => {
    expect(build(occurrence()).meta).toBe("House · 20:00");
  });

  it("SHOULD read routine · period AND routine · Any time", () => {
    expect(
      build(
        occurrence({
          task: {
            ...occurrence().task,
            time: { kind: "PERIOD", period: "MORNING" },
          },
        }),
      ).meta,
    ).toBe("House · Morning");
    expect(
      build(
        occurrence({ task: { ...occurrence().task, time: { kind: "ANY" } } }),
      ).meta,
    ).toBe("House · Any time");
  });

  it("SHOULD read the due date of a previous day", () => {
    expect(build(occurrence({ dueDate: "2026-12-18" })).meta).toBe(
      "House · Fri 18",
    );
  });

  it("SHOULD read who did it AND at what time in the zone of the viewer", () => {
    expect(build(occurrence({ mark: mark() })).meta).toBe(
      "House · Done by You at 11:10",
    );
    expect(
      build(occurrence({ mark: mark({ doneById: "u-2", markedById: "u-2" }) }))
        .meta,
    ).toBe("House · Done by Marina at 11:10");
  });

  it("SHOULD read both people WHEN another one marked it", () => {
    expect(
      build(occurrence({ mark: mark({ doneById: "u-2", markedById: "u-1" }) }))
        .meta,
    ).toBe("House · Done by Marina · marked by You");
  });

  it("SHOULD read Former member for a deleted user", () => {
    expect(
      build(occurrence({ mark: mark({ doneById: null, markedById: null }) }))
        .meta,
    ).toBe("House · Done by Former member at 11:10");
  });

  it("SHOULD read a done-ahead occurrence", () => {
    const ahead = build(
      occurrence({
        dueDate: "2026-12-23",
        mark: mark({ doneOn: "2026-12-21" }),
      }),
    );

    expect(ahead.meta).toBe("House · Done ahead: by You on Mon 21");
    expect(ahead.badges.map((badge) => badge.key)).toContain("ahead");
  });

  it("SHOULD read a skip: the text wins over the chip, no reason otherwise", () => {
    expect(
      build(
        occurrence({
          mark: mark({
            doneById: null,
            skipReason: "Rain",
            skipReasonKey: "NO_TIME",
            status: "SKIPPED",
          }),
        }),
      ).meta,
    ).toBe("House · Skipped · Rain");
    expect(
      build(
        occurrence({
          mark: mark({
            doneById: null,
            skipReasonKey: "TRAVELING",
            status: "SKIPPED",
          }),
        }),
      ).meta,
    ).toBe("House · Skipped · Traveling");
    expect(
      build(
        occurrence({
          mark: mark({ doneById: null, status: "SKIPPED" }),
        }),
      ).meta,
    ).toBe("House · Skipped · no reason");
  });

  it("SHOULD read the lines in pt-BR", () => {
    expect(build(occurrence({ mark: mark() }), tPt).meta).toBe(
      "House · Feita por Você às 11:10",
    );
    expect(
      build(
        occurrence({
          mark: mark({ doneById: null, status: "SKIPPED" }),
        }),
        tPt,
      ).meta,
    ).toBe("House · Pulada · sem motivo");
  });
});

describe("badges", () => {
  it("SHOULD show Overdue (in the text, not only by color) after the time", () => {
    const late = build(
      occurrence({
        task: { ...occurrence().task, time: { kind: "EXACT", time: "08:00" } },
      }),
    );

    expect(late.state).toBe("OVERDUE");
    expect(late.badges).toEqual([
      { key: "overdue", label: "Overdue", tone: "expense" },
    ]);
  });

  it("SHOULD show the week progress of a TIMES_PER_WEEK task", () => {
    expect(
      build(occurrence({ week: { done: 0, target: 2 } })).badges,
    ).toContainEqual({
      key: "week",
      label: "0 of 2 this week",
      tone: "accent",
    });
  });

  it("SHOULD show Any member for a family task with no assignee, never for a personal one", () => {
    const none = { ...occurrence().task, assigneeIds: [] };

    expect(
      build(occurrence({ task: none })).badges.map((badge) => badge.key),
    ).toEqual(["any"]);
    expect(
      build(occurrence({ routineId: "r-personal", task: none })).badges,
    ).toEqual([]);
  });
});

describe("circle, menu and assignees", () => {
  it("SHOULD label the circle by its action", () => {
    expect(build(occurrence()).checkLabel).toBe("Mark Dishes as done");
    expect(build(occurrence({ mark: mark() })).checkLabel).toBe("Undo Dishes");
  });

  it("SHOULD flag a read-only family AND a family routine", () => {
    expect(build(occurrence({ routineId: "r-archived" })).readOnly).toBe(true);
    expect(build(occurrence()).isFamily).toBe(true);
    expect(build(occurrence({ routineId: "r-personal" })).isFamily).toBe(false);
  });

  it("SHOULD list the assignees of a family task only", () => {
    const two = { ...occurrence().task, assigneeIds: ["u-1", "u-2"] };

    expect(build(occurrence({ task: two })).assignees).toEqual([
      { name: "You", photoUrl: undefined },
      { name: "Marina", photoUrl: undefined },
    ]);
    expect(
      build(occurrence({ routineId: "r-personal", task: two })).assignees,
    ).toEqual([]);
  });

  it("SHOULD say who else has a repeated task in a person section", () => {
    const two = { ...occurrence().task, assigneeIds: ["u-1", "u-2"] };

    expect(
      build(occurrence({ task: two }), tEn, { sectionKey: "u-2" }).meta,
    ).toBe("House · 20:00 · also in You");
    expect(
      build(occurrence({ task: two }), tEn, { sectionKey: "ME" }).meta,
    ).toBe("House · 20:00 · also in Marina");
  });

  it("SHOULD key a row by its task, due date AND prefix", () => {
    expect(build(occurrence(), tEn, { keyPrefix: "ME:" }).key).toBe(
      "ME:t-1.2026-12-21",
    );
  });
});

describe("fallbacks", () => {
  it("SHOULD fall back to the viewer zone WHEN the zone name is not valid", () => {
    expect(
      build(occurrence({ mark: mark() }), tEn, { timeZone: "Not/AZone" }).meta,
    ).toMatch(/^House · Done by You at \d{2}:\d{2}$/);
  });

  it("SHOULD read a Sunday as the seventh weekday", () => {
    expect(build(occurrence({ dueDate: "2026-12-20" })).meta).toBe(
      "House · Sun 20",
    );
  });

  it("SHOULD read an unknown routine as empty AND an unknown person as a former member", () => {
    const result = build(
      occurrence({
        mark: mark({ doneById: "u-gone", markedById: "u-gone" }),
        routineId: "r-gone",
      }),
    );

    expect(result.meta).toBe("Done by Former member at 11:10");
    expect(result.routineColor).toBe("");
    expect(result.routineIcon).toBe("");
    expect(result.readOnly).toBe(false);
    expect(result.assignees).toEqual([]);
  });

  it("SHOULD name an unknown co-assignee as a former member AND say nothing WHEN nobody else has the task", () => {
    const shared = occurrence({
      task: { ...occurrence().task, assigneeIds: ["u-1", "u-gone"] },
    });

    expect(build(shared, tEn, { sectionKey: "ME" }).meta).toContain(
      "Former member",
    );

    const twice = occurrence({
      task: { ...occurrence().task, assigneeIds: ["u-1", "u-1"] },
    });

    expect(build(twice, tEn, { sectionKey: "ME" }).meta).toBe("House · 20:00");
  });
});
