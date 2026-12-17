import {
  ChecklistGroup,
  ChecklistItem,
  ChecklistState,
} from "@domain/entities/travel/TripChecklistEntities";

import {
  checklistTitleKey,
  deadlineOf,
  departureText,
  doneText,
  dueBadge,
  groupItems,
  pendingState,
  previewApply,
  subtitleParts,
  tabCount,
  withOverlay,
} from "./checklistModel";

function item(over: Partial<ChecklistItem>): ChecklistItem {
  return {
    group: ChecklistGroup.DOCUMENTS,
    id: "i",
    state: ChecklistState.NO_DEADLINE,
    title: "Passport",
    ...over,
  };
}

const today = "2026-12-08";

describe("deadlineOf", () => {
  it("SHOULD count the days back from the departure", () => {
    expect(deadlineOf("2027-02-10", 90)).toBe("2026-11-12");
    expect(deadlineOf("2027-02-10", 0)).toBe("2027-02-10");
  });
});

describe("checklistTitleKey", () => {
  it("SHOULD ignore accents, case and extra spaces", () => {
    expect(checklistTitleKey("  Passaporte   VÁLIDO ")).toBe(
      "passaporte valido",
    );
  });
});

describe("groupItems AND tabCount", () => {
  const items = [
    item({ id: "1", state: ChecklistState.LATE }),
    item({ group: ChecklistGroup.MONEY, id: "2", state: ChecklistState.DONE }),
    item({
      group: ChecklistGroup.MONEY,
      id: "3",
      state: ChecklistState.ON_TIME,
    }),
  ];

  it("SHOULD keep the fixed group order AND hide a group with no row in the tab", () => {
    expect(
      groupItems(items, "pending").map((g) => [g.group, g.items.length]),
    ).toEqual([
      [ChecklistGroup.DOCUMENTS, 1],
      [ChecklistGroup.MONEY, 1],
    ]);
    expect(groupItems(items, "done").map((g) => g.group)).toEqual([
      ChecklistGroup.MONEY,
    ]);
    expect(groupItems(items, "all")).toHaveLength(2);
  });
  it("SHOULD count the done items of the whole group", () => {
    const money = groupItems(items, "pending")[1];

    expect([money.done, money.total]).toEqual([1, 2]);
  });
  it("SHOULD count each tab", () => {
    expect([
      tabCount(items, "all"),
      tabCount(items, "pending"),
      tabCount(items, "done"),
    ]).toEqual([3, 2, 1]);
  });
});

describe("dueBadge", () => {
  it("SHOULD badge a late item with its date", () => {
    expect(
      dueBadge(
        { dueDate: "2026-11-12", state: ChecklistState.LATE },
        today,
        "en-US",
      ),
    ).toEqual({
      text: { key: "travel.checklist.state.LATE", params: { date: "Nov 12" } },
      tone: "expense",
    });
  });
  it("SHOULD badge a due soon item in days AND today", () => {
    expect(
      dueBadge(
        { dueDate: "2026-12-12", state: ChecklistState.DUE_SOON },
        today,
        "en-US",
      ),
    ).toMatchObject({
      text: {
        key: "travel.checklist.state.DUE_SOON_other",
        params: { days: 4 },
      },
      tone: "warning",
    });
    expect(
      dueBadge(
        { dueDate: "2026-12-09", state: ChecklistState.DUE_SOON },
        today,
        "en-US",
      ).text?.key,
    ).toBe("travel.checklist.state.DUE_SOON_one");
    expect(
      dueBadge(
        { dueDate: today, state: ChecklistState.DUE_SOON },
        today,
        "en-US",
      ).text?.key,
    ).toBe("travel.checklist.state.DUE_TODAY");
  });
  it("SHOULD show only the date when on time AND 'no deadline' otherwise", () => {
    expect(
      dueBadge(
        { dueDate: "2027-01-11", state: ChecklistState.ON_TIME },
        today,
        "en-US",
      ),
    ).toEqual({
      label: "Jan 11, 2027",
      tone: "neutral",
    });
    expect(
      dueBadge({ state: ChecklistState.NO_DEADLINE }, today, "en-US").text?.key,
    ).toBe("travel.checklist.state.NO_DEADLINE");
    expect(
      dueBadge({ state: ChecklistState.DUE_SOON }, today, "en-US").text?.key,
    ).toBe("travel.checklist.state.DUE_TODAY");
  });
});

describe("doneText", () => {
  const lookups = { travelers: [], users: [{ id: "u2", name: "Maria" }] };

  it("SHOULD say 'by you', by name AND only the date", () => {
    const doneAt = "2026-12-05T13:10:00.000Z";

    expect(
      doneText({ doneAt, doneBy: "u1" }, lookups, "u1", today, "en-US").key,
    ).toBe("travel.checklist.doneByYou");
    expect(
      doneText({ doneAt, doneBy: "u2" }, lookups, "u1", today, "en-US"),
    ).toMatchObject({
      key: "travel.checklist.doneBy",
      params: { name: "Maria" },
    });
    expect(doneText({ doneAt }, lookups, "u1", today, "en-US").key).toBe(
      "travel.checklist.doneOn",
    );
  });
});

describe("subtitleParts AND departureText", () => {
  it("SHOULD name the responsible traveler", () => {
    const lookups = {
      travelers: [{ id: "t", kind: "GUEST" as const, name: "Ana" }],
      users: [],
    };

    expect(subtitleParts(item({ travelerId: "t" }), lookups).responsible).toBe(
      "Ana",
    );
    expect(subtitleParts(item({}), undefined).responsible).toBeUndefined();
  });
  it("SHOULD say when the trip departs or departed", () => {
    expect(
      departureText({ startDate: "2027-02-10" }, today, "en-US"),
    ).toMatchObject({
      key: "travel.checklist.departureIn_other",
      params: { days: 64 },
    });
    expect(
      departureText({ startDate: "2026-12-07" }, today, "en-US"),
    ).toMatchObject({
      key: "travel.checklist.departedAgo_one",
      params: { days: 1 },
    });
    expect(departureText({}, today, "en-US")).toMatchObject({
      key: "travel.checklist.departureIn_other",
      params: { days: 0 },
    });
  });
});

describe("previewApply", () => {
  const trip = { startDate: "2027-02-10" };
  const travelers = [{ id: "a" }, { id: "b" }];
  const bank = {
    daysBefore: 7,
    group: ChecklistGroup.MONEY,
    perTraveler: false,
    title: "Bank",
  };
  const passport = {
    daysBefore: 90,
    group: ChecklistGroup.DOCUMENTS,
    perTraveler: true,
    title: "Passport",
  };

  it("SHOULD count one row per traveler for a per-traveler item AND list the first rows", () => {
    const preview = previewApply(
      [[bank, passport]],
      trip,
      travelers,
      [],
      today,
      "en-US",
    );

    expect(preview).toMatchObject({ created: 3, more: 0, skipped: 0 });
    expect(preview.rows[0]).toEqual({ date: "Feb 3, 2027", title: "Bank" });
  });
  it("SHOULD skip an existing item AND repeated items of the batch", () => {
    const existing = [item({ group: ChecklistGroup.MONEY, title: "bank" })];
    const preview = previewApply(
      [[bank], [bank, passport]],
      trip,
      travelers,
      existing,
      today,
      "en-US",
    );

    expect(preview).toMatchObject({ created: 2, skipped: 2 });
  });
  it("SHOULD cut the list at 9 rows AND count the others", () => {
    const many = Array.from({ length: 12 }, (_, index) => ({
      group: ChecklistGroup.OTHER,
      perTraveler: false,
      title: `Item ${index}`,
    }));
    const preview = previewApply([many], trip, travelers, [], today, "en-US");

    expect(preview).toMatchObject({ created: 12, more: 3 });
    expect(preview.rows).toHaveLength(9);
    expect(preview.rows[0].date).toBeUndefined();
  });
  it("SHOULD start the deadlines from today WHEN the trip has no start date", () => {
    const preview = previewApply(
      [[bank]],
      { startDate: undefined },
      travelers,
      [],
      today,
      "en-US",
    );

    expect(preview.rows[0]).toEqual({ date: "Dec 1", title: "Bank" });
  });
});

describe("pendingState AND withOverlay", () => {
  it("SHOULD read the state of a pending item against today", () => {
    expect(pendingState(undefined, today)).toBe(ChecklistState.NO_DEADLINE);
    expect(pendingState("2026-12-07", today)).toBe(ChecklistState.LATE);
    expect(pendingState("2026-12-15", today)).toBe(ChecklistState.DUE_SOON);
    expect(pendingState("2026-12-16", today)).toBe(ChecklistState.ON_TIME);
  });
  it("SHOULD tick an item as done by the user AND untick it back to pending", () => {
    const rows = [
      item({ dueDate: "2026-12-10", id: "a", state: ChecklistState.DUE_SOON }),
      item({
        doneAt: "2026-12-01T10:00:00.000Z",
        dueDate: "2026-12-01",
        id: "b",
        state: ChecklistState.DONE,
      }),
      item({ id: "c" }),
    ];
    const result = withOverlay(rows, { a: true, b: false }, "u1", today);

    expect(result[0]).toMatchObject({
      doneBy: "u1",
      state: ChecklistState.DONE,
    });
    expect(result[1]).toMatchObject({
      doneAt: undefined,
      state: ChecklistState.LATE,
    });
    expect(result[2]).toBe(rows[2]);
  });
});
