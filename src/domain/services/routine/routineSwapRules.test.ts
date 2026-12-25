import { RoutineOccurrence } from "@domain/entities/routine/RoutineEntities";

import {
  canChangeOwner,
  canRequestOccurrence,
  SwapMenuInput,
  swapMenuItems,
  turnRowMenuItems,
  validateSwapDraft,
} from "./routineSwapRules";

const TODAY = "2026-12-23";

function input(overrides: Partial<SwapMenuInput> = {}): SwapMenuInput {
  return {
    isFamily: true,
    meId: "me",
    occurrence: occurrence(),
    readOnly: false,
    today: TODAY,
    ...overrides,
  };
}

function occurrence(
  overrides: Partial<RoutineOccurrence> = {},
): RoutineOccurrence {
  return {
    canRequest: true,
    dueDate: TODAY,
    maintenance: false,
    mark: null,
    missedOn: null,
    override: null,
    ownerUserId: "me",
    request: null,
    roomId: null,
    routineId: "r-1",
    state: "PENDING",
    stockItems: [],
    stockMode: "AUTO",
    task: {
      assigneeIds: [],
      assignmentMode: "ROTATION",
      frequencyKind: "INTERVAL",
      name: "Trash",
      rotationNext: null,
      rotationUnit: "OCCURRENCE",
      time: { kind: "ANY" },
      weight: 2,
    },
    taskId: "t-1",
    turnUserId: "me",
    week: null,
    ...overrides,
  };
}

describe("swapMenuItems", () => {
  it("SHOULD offer pass, swap and change on my eligible row", () => {
    expect(swapMenuItems(input())).toEqual(["pass", "swap", "change"]);
  });

  it("SHOULD offer only change on someone else's row", () => {
    expect(
      swapMenuItems(
        input({
          occurrence: occurrence({ canRequest: false, ownerUserId: "other" }),
        }),
      ),
    ).toEqual(["change"]);
  });

  it("SHOULD offer nothing on a personal routine", () => {
    expect(swapMenuItems(input({ isFamily: false }))).toEqual([]);
  });

  it("SHOULD offer nothing on a read-only family", () => {
    expect(swapMenuItems(input({ readOnly: true }))).toEqual([]);
  });

  it("SHOULD offer nothing on a marked row", () => {
    const mark = { status: "DONE" } as RoutineOccurrence["mark"];

    expect(swapMenuItems(input({ occurrence: occurrence({ mark }) }))).toEqual(
      [],
    );
  });

  it("SHOULD offer change and cancel while my request is open", () => {
    const request = {
      expiresAt: "x",
      id: "q",
      kind: "PASS",
      nobodyLeft: false,
      refusedById: null,
      status: "OPEN",
      targetUserId: null,
    } as const;

    expect(
      swapMenuItems(
        input({ occurrence: occurrence({ canRequest: false, request }) }),
      ),
    ).toEqual(["change", "cancel"]);
  });

  it("SHOULD keep pass and swap after a refused request", () => {
    const request = {
      expiresAt: "x",
      id: "q",
      kind: "PASS",
      nobodyLeft: false,
      refusedById: "other",
      status: "REFUSED",
      targetUserId: "other",
    } as const;

    expect(
      swapMenuItems(input({ occurrence: occurrence({ request }) })),
    ).toEqual(["pass", "swap", "change"]);
  });

  it("SHOULD not offer a request on a TIMES_PER_WEEK task, nor change", () => {
    const row = occurrence({
      task: { ...occurrence().task, frequencyKind: "TIMES_PER_WEEK" },
    });

    expect(swapMenuItems(input({ occurrence: row }))).toEqual([]);
  });

  it("SHOULD not offer a request in the past but still allow change within 7 days", () => {
    const row = occurrence({ dueDate: "2026-12-20" });

    expect(swapMenuItems(input({ occurrence: row }))).toEqual(["change"]);
    expect(
      swapMenuItems(
        input({ occurrence: occurrence({ dueDate: "2026-12-10" }) }),
      ),
    ).toEqual([]);
  });

  it("SHOULD stop at today plus 14 days", () => {
    expect(
      swapMenuItems(
        input({ occurrence: occurrence({ dueDate: "2027-01-06" }) }),
      ),
    ).toEqual(["pass", "swap", "change"]);
    expect(
      swapMenuItems(
        input({ occurrence: occurrence({ dueDate: "2027-01-07" }) }),
      ),
    ).toEqual([]);
  });

  it("SHOULD not change a row nobody owns", () => {
    expect(
      canChangeOwner(input({ occurrence: occurrence({ ownerUserId: null }) })),
    ).toBe(false);
  });

  it("SHOULD not request when the API says no", () => {
    expect(
      canRequestOccurrence({
        ...input(),
        occurrence: occurrence({ canRequest: false }),
      }),
    ).toBe(false);
  });
});

describe("a missed occurrence (spec 179)", () => {
  it("SHOULD NOT offer change WHEN the state is MISSED", () => {
    const missed = occurrence({
      dueDate: "2026-12-20",
      missedOn: "2026-12-21",
      state: "MISSED",
    });

    expect(canChangeOwner(input({ occurrence: missed }))).toBe(false);
    expect(swapMenuItems(input({ occurrence: missed }))).not.toContain(
      "change",
    );
  });

  it("SHOULD NOT offer change WHEN the missed day passed on the client clock", () => {
    const stale = occurrence({
      dueDate: "2026-12-20",
      missedOn: "2026-12-22",
      state: "OVERDUE",
    });

    expect(canChangeOwner(input({ occurrence: stale }))).toBe(false);
  });
});

describe("validateSwapDraft", () => {
  const base = {
    kind: "PASS",
    message: "",
    option: null,
    targetId: "FAMILY",
  } as const;

  it("SHOULD accept a pass to the whole family", () => {
    expect(validateSwapDraft(base)).toEqual({ valid: true });
  });

  it("SHOULD need a target", () => {
    expect(validateSwapDraft({ ...base, targetId: null })).toEqual({
      error: "TARGET_REQUIRED",
      valid: false,
    });
  });

  it("SHOULD need a person and an option for a swap", () => {
    expect(
      validateSwapDraft({ ...base, kind: "SWAP", targetId: "FAMILY" }).error,
    ).toBe("TARGET_REQUIRED");
    expect(
      validateSwapDraft({ ...base, kind: "SWAP", targetId: "u-2" }).error,
    ).toBe("OPTION_REQUIRED");
    expect(
      validateSwapDraft({
        ...base,
        kind: "SWAP",
        option: { dueDate: TODAY, taskId: "t-2" },
        targetId: "u-2",
      }),
    ).toEqual({ valid: true });
  });

  it("SHOULD trim the note before counting 200", () => {
    expect(
      validateSwapDraft({ ...base, message: ` ${"a".repeat(200)} ` }).valid,
    ).toBe(true);
    expect(validateSwapDraft({ ...base, message: "a".repeat(201) }).error).toBe(
      "MESSAGE_TOO_LONG",
    );
  });
});

describe("turnRowMenuItems", () => {
  const row = {
    canRequest: true,
    dueDate: "2026-12-25",
    maintenance: false,
    override: null,
    ownerUserId: "me",
    request: null,
  };

  it("SHOULD offer pass, swap and change on my row, change on another's", () => {
    expect(turnRowMenuItems({ meId: "me", row, today: TODAY })).toEqual([
      "pass",
      "swap",
      "change",
    ]);
    expect(
      turnRowMenuItems({
        meId: "me",
        row: { ...row, canRequest: false, ownerUserId: "other" },
        today: TODAY,
      }),
    ).toEqual(["change"]);
  });

  it("SHOULD offer change and cancel while my request is open", () => {
    const request = { status: "OPEN" } as never;

    expect(
      turnRowMenuItems({ meId: "me", row: { ...row, request }, today: TODAY }),
    ).toEqual(["change", "cancel"]);
  });
});
