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
  previousTotal: 0,
  rooms: [],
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
    note: null,
    skipReason: null,
    skipReasonKey: null,
    status: "DONE",
    turnUserId: null,
    weight: null,
    ...overrides,
  };
}

function occurrence(
  overrides: Partial<RoutineOccurrence> = {},
): RoutineOccurrence {
  const merged: RoutineOccurrence = {
    canRequest: false,
    dueDate: "2026-12-21",
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: null,
    request: null,
    roomId: null,
    routineId: "r-family",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: ["u-1"],
      assignmentMode: "ASSIGNEES",
      frequencyKind: "INTERVAL",
      name: "Dishes",
      rotationNext: null,
      rotationUnit: null,
      time: { kind: "EXACT", time: "20:00" },
      weight: 2,
    },
    taskId: "t-1",
    turnUserId: null,
    week: null,
    ...overrides,
  };

  // The owner follows the turn, then the single assignee, unless the test sets it.
  return {
    ...merged,
    ownerUserId:
      "ownerUserId" in overrides
        ? (overrides.ownerUserId ?? null)
        : (merged.turnUserId ??
          (merged.task.assigneeIds.length === 1
            ? merged.task.assigneeIds[0]
            : null)),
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

describe("rotation (spec 175 FR 13, 18)", () => {
  function rotating(
    overrides: Partial<RoutineOccurrence> = {},
    task: Partial<RoutineOccurrence["task"]> = {},
  ) {
    const base = occurrence();

    return occurrence({
      task: {
        ...base.task,
        assigneeIds: [],
        assignmentMode: "ROTATION",
        rotationNext: { date: "2026-12-25", userId: "u-3" },
        rotationUnit: "OCCURRENCE",
        ...task,
      },
      turnUserId: "u-2",
      ...overrides,
    });
  }

  it("SHOULD show only the turn person's avatar AND the other person's turn badge", () => {
    const row = build(rotating());

    expect(row.assignees).toEqual([{ name: "Marina" }]);
    expect(row.turn).toMatchObject({
      badge: "other",
      label: "Marina's turn",
    });
    expect(row.badges.map((badge) => badge.key)).not.toContain("any");
  });

  it("SHOULD say Your turn WHEN it is the viewer's turn", () => {
    const row = build(rotating({ turnUserId: "u-1" }));

    expect(row.turn).toMatchObject({ badge: "mine", label: "Your turn" });
    expect(row.assignees).toEqual([{ name: "You" }]);
  });

  it("SHOULD add the next turn to the meta of each occurrence", () => {
    expect(build(rotating()).meta).toBe("House · 20:00 · next: Fri 25, Caio");
    expect(build(rotating({}, { rotationNext: null })).meta).toBe(
      "House · 20:00",
    );
  });

  it("SHOULD add the week range for a week rotation", () => {
    const row = build(rotating({}, { rotationUnit: "WEEK" }));

    expect(row.meta).toBe("House · 20:00 · Marina's week (Dec 21–27)");
    expect(
      build(rotating({}, { rotationUnit: "WEEK" }), tPt, {
        languageTag: "pt-BR",
      }).meta,
    ).toBe("House · 20:00 · semana de Marina (21–27 dez)");
    expect(
      build(rotating({ dueDate: "2026-12-30" }, { rotationUnit: "WEEK" })).meta,
    ).toBe("House · 20:00 · Marina's week (Dec 28–Jan 3)");
  });

  it("SHOULD add the month for a month rotation AND the 'Your' words for the viewer", () => {
    expect(build(rotating({}, { rotationUnit: "MONTH" })).meta).toBe(
      "House · 20:00 · Marina's month",
    );
    expect(
      build(rotating({ turnUserId: "u-1" }, { rotationUnit: "MONTH" })).meta,
    ).toBe("House · 20:00 · Your month");
    expect(
      build(rotating({ turnUserId: "u-1" }, { rotationUnit: "WEEK" })).meta,
    ).toBe("House · 20:00 · Your week (Dec 21–27)");
  });

  it("SHOULD read a done row by someone else as 'in place of' with the badge", () => {
    const row = build(
      rotating({ mark: mark({ doneById: "u-1", markedById: "u-1" }) }),
    );

    expect(row.meta).toBe("House · Done by You in place of Marina at 11:10");
    expect(row.turn).toMatchObject({
      badge: "inPlaceOf",
      label: "In place of Marina",
    });
  });

  it("SHOULD append 'marked by' WHEN the marker differs from who did it", () => {
    const row = build(
      rotating({ mark: mark({ doneById: "u-3", markedById: "u-1" }) }),
    );

    expect(row.meta).toBe(
      "House · Done by Caio in place of Marina at 11:10 · marked by You",
    );
  });

  it("SHOULD keep the 174 text AND no badge WHEN the turn person did it", () => {
    const row = build(
      rotating({ mark: mark({ doneById: "u-2", markedById: "u-2" }) }),
    );

    expect(row.meta).toBe("House · Done by Marina at 11:10");
    expect(row.turn).toBeNull();
  });

  it("SHOULD keep the done-ahead text over 'in place of'", () => {
    const row = build(
      rotating({
        dueDate: "2026-12-23",
        mark: mark({ doneById: "u-1", doneOn: "2026-12-21" }),
      }),
    );

    expect(row.meta).toContain("Done ahead: by You on");
  });

  it("SHOULD read a skipped row with the turn AND the reason", () => {
    const withKey = build(
      rotating({
        mark: mark({
          skipReasonKey: "TRAVELING",
          status: "SKIPPED",
        } as never),
      }),
    );
    const withText = build(
      rotating({ mark: mark({ skipReason: "Away", status: "SKIPPED" }) }),
    );
    const plain = build(rotating({ mark: mark({ status: "SKIPPED" }) }));
    const mine = build(
      rotating({ mark: mark({ status: "SKIPPED" }), turnUserId: "u-1" }),
    );

    expect(withKey.meta).toContain("Skipped · Marina's turn · “");
    expect(withText.meta).toBe("House · Skipped · Marina's turn · “Away”");
    expect(plain.meta).toBe("House · Skipped · Marina's turn");
    expect(mine.meta).toBe("House · Skipped · your turn");
    expect(withText.turn).toBeNull();
  });

  it("SHOULD read a null turn as the former member", () => {
    const open = build(rotating({ turnUserId: null }));
    const done = build(rotating({ mark: mark(), turnUserId: null }));

    expect(open.turn).toMatchObject({
      badge: "former",
      label: "Former member's turn",
      person: null,
    });
    expect(open.assignees).toEqual([]);
    expect(done.turn?.badge).toBe("former");
    expect(done.meta).toBe("House · Done by You at 11:10");
  });

  it("SHOULD read the rotation words in Portuguese", () => {
    expect(build(rotating(), tPt).turn?.label).toBe("Vez de Marina");
    expect(build(rotating({ turnUserId: "u-1" }), tPt).turn?.label).toBe(
      "Sua vez",
    );
    expect(build(rotating({ mark: mark() }), tPt).meta).toBe(
      "House · Feita por Você no lugar de Marina às 11:10",
    );
    expect(build(rotating(), tPt).meta).toBe(
      "House · 20:00 · próxima: Sex 25, Caio",
    );
  });

  it("SHOULD leave an ASSIGNEES task without a turn", () => {
    expect(build(occurrence()).turn).toBeNull();
  });
});

describe("swap badges (spec 177)", () => {
  const now = new Date("2026-12-21T13:00:00Z");
  const request = {
    expiresAt: "2026-12-21T23:00:00Z",
    id: "q-1",
    kind: "PASS" as const,
    nobodyLeft: false,
    refusedById: null,
    status: "OPEN" as const,
    targetUserId: null,
  };

  it("SHOULD badge a request sent to the family with its expiry in the meta", () => {
    const row = build(occurrence({ request }), tEn, { now });

    expect(row.swap).toEqual({
      kind: "sent",
      label: "Request sent",
      tone: "warning",
    });
    expect(row.meta).toBe(
      "House · 20:00 · open to the family, expires today 23:00",
    );
  });

  it("SHOULD name the person of a personal request", () => {
    const row = build(
      occurrence({ request: { ...request, targetUserId: "u-2" } }),
      tEn,
      { now },
    );

    expect(row.meta).toContain("to Marina, expires today 23:00");
  });

  it("SHOULD say nobody accepted yet WHEN everyone refused", () => {
    expect(
      build(occurrence({ request: { ...request, nobodyLeft: true } }), tEn, {
        now,
      }).swap?.label,
    ).toBe("Nobody accepted yet");
  });

  it("SHOULD badge a refused request with the name", () => {
    expect(
      build(
        occurrence({
          request: {
            ...request,
            refusedById: "u-2",
            status: "REFUSED",
            targetUserId: "u-2",
          },
        }),
        tEn,
        { now },
      ).swap,
    ).toEqual({ kind: "refused", label: "Marina refused", tone: "expense" });
  });

  it("SHOULD badge a passed occurrence mine, with the avatar of the new owner AND the meta", () => {
    const row = build(
      occurrence({
        override: {
          changedById: "u-2",
          previousUserId: "u-2",
          source: "REQUEST",
          userId: "u-1",
        },
        ownerUserId: "u-1",
      }),
    );

    expect(row.swap).toEqual({
      kind: "swapped",
      label: "Your turn · swapped",
      tone: "accent",
    });
    expect(row.meta).toBe("House · 20:00 · was Marina's, passed by Marina");
    expect(row.assignees).toHaveLength(1);
    expect(row.turn).toBeNull();
  });

  it("SHOULD badge a changed occurrence of someone else, in pt-BR too", () => {
    const override = {
      changedById: "u-1",
      previousUserId: "u-1",
      source: "DIRECT" as const,
      userId: "u-2",
    };
    const row = build(occurrence({ override, ownerUserId: "u-2" }));

    expect(row.swap).toEqual({
      kind: "changed",
      label: "Marina's turn · changed",
      tone: "expense",
    });
    expect(row.meta).toContain("changed by You");
    expect(
      build(occurrence({ override, ownerUserId: "u-2" }), tPt).swap?.label,
    ).toBe("Vez de Marina · mudada");
  });

  it("SHOULD not badge a marked row nor a row with neither", () => {
    expect(build(occurrence()).swap).toBeNull();
    expect(
      build(
        occurrence({
          mark: mark(),
          override: {
            changedById: "u-2",
            previousUserId: "u-2",
            source: "DIRECT",
            userId: "u-1",
          },
        }),
      ).swap,
    ).toBeNull();
  });
});

describe("stored turn of a single-assignee task (spec 178 FR 5)", () => {
  it("SHOULD show no turn badge nor turn avatar for a marked ASSIGNEES task", () => {
    const ui = build(
      occurrence({
        mark: mark({ turnUserId: "u-1" }),
        turnUserId: "u-1",
      }),
    );

    expect(ui.turn).toBeNull();
    expect(ui.swap).toBeNull();
    expect(ui.assignees).toEqual([{ name: "You", photoUrl: undefined }]);
  });
});
