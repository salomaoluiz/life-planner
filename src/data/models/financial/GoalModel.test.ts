import GoalModel from "./GoalModel";

const source = {
  accountId: "account-1",
  archived: false,
  cameIn: 50000,
  cap: 1000000,
  counted: 800000,
  id: "source-1",
  kind: "ACCOUNT",
  mode: "WHOLE_BALANCE",
  name: "Savings",
  rateMissing: false,
  value: 800000,
};
const asset = {
  archived: true,
  assetId: "asset-1",
  cameIn: 0,
  counted: 450000,
  id: "source-2",
  kind: "ASSET",
  name: "Bond",
  rateMissing: true,
  value: 450000,
};
const summary = {
  archived: false,
  color: "#336699",
  current: {
    cameIn: 50000,
    item: { id: "item-1", status: "OPEN" },
    left: 88500,
    month: "2026-12",
    needed: 138500,
    skipped: false,
  },
  deadlineMonth: "2027-12",
  icon: "shield",
  id: "goal-1",
  itemDay: 5,
  left: 1750000,
  monthsLeft: 13,
  name: "Emergency",
  originAccountId: "account-2",
  owner: "USER",
  ownerId: "user-1",
  percentBp: 4200,
  saved: 1250000,
  sources: [source, asset],
  state: "ON_TRACK",
  target: 3000000,
};

it("SHOULD map a list with its totals, the sources AND the trip goals", () => {
  const list = GoalModel.listFromJSON({
    items: [summary, { ...summary, current: null, doneMonth: "2026-09" }],
    totals: {
      cameInThisMonth: 1,
      leftThisMonth: 2,
      neededThisMonth: 3,
      openItems: 4,
      saved: 5,
      target: 6,
    },
    tripGoals: [
      {
        color: null,
        deadline: "2027-04",
        icon: "airplane",
        percentBp: 7100,
        perMonth: 190000,
        saved: 1840000,
        state: "BEHIND",
        target: 2600000,
        tripId: "trip-1",
        tripName: "Japan",
      },
    ],
  });

  expect(list.items[0]).toMatchObject({
    id: "goal-1",
    originAccountId: "account-2",
    state: "ON_TRACK",
  });
  expect(list.items[0].current).toEqual({
    cameIn: 50000,
    item: { id: "item-1", status: "OPEN" },
    left: 88500,
    month: "2026-12",
    needed: 138500,
    skipped: false,
  });
  expect(list.items[0].sources[0]).toMatchObject({
    accountId: "account-1",
    cap: 1000000,
    mode: "WHOLE_BALANCE",
  });
  expect(list.items[0].sources[1]).toMatchObject({
    archived: true,
    assetId: "asset-1",
    rateMissing: true,
  });
  expect(list.items[0].sources[1].cap).toBeUndefined();
  expect(list.items[1]).toMatchObject({ current: null, doneMonth: "2026-09" });
  expect(list.totals).toEqual({
    cameInThisMonth: 1,
    leftThisMonth: 2,
    neededThisMonth: 3,
    openItems: 4,
    saved: 5,
    target: 6,
  });
  expect(list.tripGoals[0]).toMatchObject({
    tripId: "trip-1",
    tripName: "Japan",
  });
});

it("SHOULD default a list WITHOUT items, totals or trip goals", () => {
  const list = GoalModel.listFromJSON({});

  expect(list.items).toEqual([]);
  expect(list.tripGoals).toEqual([]);
  expect(list.totals.saved).toBe(0);
});

it("SHOULD map the detail with notes, overlaps, months AND the plan", () => {
  const detail = GoalModel.detailResponseFromJSON({
    goal: {
      ...summary,
      notes: "scanner",
      overlaps: [
        {
          goalId: "goal-2",
          name: "Printer",
          sourceId: "account-1",
          sourceKind: "ACCOUNT",
        },
        {
          name: "Trip",
          sourceId: "asset-1",
          sourceKind: "ASSET",
          tripId: "trip-1",
        },
      ],
    },
    months: [{ cameIn: 1, month: "2026-11", needed: 2, skipped: true }],
    plan: [{ amount: 10, month: "2026-12", savedAfter: 20 }],
  });

  expect(detail.goal.notes).toBe("scanner");
  expect(detail.goal.overlaps).toEqual([
    {
      goalId: "goal-2",
      name: "Printer",
      sourceId: "account-1",
      sourceKind: "ACCOUNT",
    },
    {
      name: "Trip",
      sourceId: "asset-1",
      sourceKind: "ASSET",
      tripId: "trip-1",
    },
  ]);
  expect(detail.months).toEqual([
    { cameIn: 1, month: "2026-11", needed: 2, skipped: true },
  ]);
  expect(detail.plan).toEqual([
    { amount: 10, month: "2026-12", savedAfter: 20 },
  ]);
});

it("SHOULD map a detail WITHOUT notes or overlaps", () => {
  expect(GoalModel.detailFromJSON(summary)).toMatchObject({
    notes: null,
    overlaps: [],
  });
});

it("SHOULD map the preview", () => {
  const preview = GoalModel.previewFromJSON({
    counted: [
      {
        archived: false,
        counted: 90000,
        id: "account-1",
        kind: "ACCOUNT",
        name: "Savings",
        rateMissing: false,
        value: 90000,
      },
    ],
    left: 210000,
    monthsLeft: 7,
    neededThisMonth: 30000,
    overlaps: [],
    plan: [{ amount: 30000, month: "2026-12", savedAfter: 120000 }],
    saved: 90000,
  });

  expect(preview).toMatchObject({
    left: 210000,
    monthsLeft: 7,
    neededThisMonth: 30000,
    saved: 90000,
  });
  expect(preview.counted[0]).toMatchObject({ counted: 90000, id: "account-1" });
  expect(preview.plan).toHaveLength(1);
});

it("SHOULD map the panel of an inbox item", () => {
  expect(
    GoalModel.itemPanelFromJSON({
      cameIn: 50000,
      color: null,
      icon: "shield",
      id: "goal-1",
      month: "2026-12",
      name: "Emergency",
      needed: 138500,
      sources: [{ id: "account-1", kind: "ACCOUNT", name: "Savings" }],
    }),
  ).toEqual({
    cameIn: 50000,
    color: null,
    icon: "shield",
    id: "goal-1",
    month: "2026-12",
    name: "Emergency",
    needed: 138500,
    sources: [{ id: "account-1", kind: "ACCOUNT", name: "Savings" }],
  });
});

it("SHOULD default every missing field of a payload with empty rows", () => {
  const list = GoalModel.listFromJSON({
    items: [{ current: { item: {} }, sources: [{}] }],
    tripGoals: [{}],
  });
  const response = GoalModel.detailResponseFromJSON({
    goal: { current: {}, overlaps: [{}], sources: [{}] },
    months: [{}],
    plan: [{}],
  });
  const preview = GoalModel.previewFromJSON({
    counted: [{}],
    overlaps: [{}],
    plan: [{}],
  });
  const panel = GoalModel.itemPanelFromJSON({ sources: [{}] });

  expect(list.items[0].name).toBe("");
  expect(list.items[0].sources[0].value).toBe(0);
  expect(list.items[0].current?.left).toBe(0);
  expect(list.tripGoals[0].saved).toBe(0);
  expect(response.goal.overlaps[0].name).toBe("");
  expect(response.months[0].needed).toBe(0);
  expect(response.plan[0].amount).toBe(0);
  expect(preview.counted[0].counted).toBe(0);
  expect(preview.counted[0].archived).toBe(false);
  expect(preview.plan[0].savedAfter).toBe(0);
  expect(panel.sources[0].id).toBe("");
  expect(panel.needed).toBe(0);
});
