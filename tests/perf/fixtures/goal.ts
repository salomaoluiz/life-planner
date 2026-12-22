// Spec 168: one active goal for the list, the detail and the form of the perf tests.
const summary = {
  archived: false,
  color: null,
  current: {
    cameIn: 50000,
    item: { id: "9a1c2b9e-1d2a-4c55-9a7e-0b8e3c1f2a10", status: "OPEN" },
    left: 88500,
    month: "2026-12",
    needed: 138500,
    skipped: false,
  },
  deadlineMonth: "2027-12",
  icon: "shield-outline",
  id: "c1c2b9e6-1d2a-4c55-9a7e-0b8e3c1f2a10",
  itemDay: 5,
  left: 1750000,
  monthsLeft: 13,
  name: "Emergency",
  originAccountId: "6f1c2b9e-1d2a-4c55-9a7e-0b8e3c1f2a10",
  owner: "USER",
  ownerId: "5fb9220d-9b0f-4d32-a248-6492457c3890",
  percentBp: 4200,
  saved: 1250000,
  sources: [
    {
      accountId: "7f1c2b9e-1d2a-4c55-9a7e-0b8e3c1f2a10",
      archived: false,
      cameIn: 50000,
      counted: 800000,
      id: "7f1c2b9e-1d2a-4c55-9a7e-0b8e3c1f2a10",
      kind: "ACCOUNT",
      mode: "WHOLE_BALANCE",
      name: "Savings",
      rateMissing: false,
      value: 800000,
    },
  ],
  state: "ON_TRACK",
  target: 3000000,
};
const goalList = {
  items: [summary],
  totals: {
    cameInThisMonth: 50000,
    leftThisMonth: 88500,
    neededThisMonth: 138500,
    openItems: 1,
    saved: 1250000,
    target: 3000000,
  },
  tripGoals: [],
};
const goalDetail = {
  goal: { ...summary, notes: null, overlaps: [] },
  months: [
    { cameIn: 140000, month: "2026-11", needed: 136000, skipped: false },
  ],
  plan: [{ amount: 138500, month: "2026-12", savedAfter: 1388500 }],
};
const goalPreview = {
  counted: [],
  left: 1750000,
  monthsLeft: 13,
  neededThisMonth: 138500,
  overlaps: [],
  plan: goalDetail.plan,
  saved: 1250000,
};

export { goalDetail, goalList, goalPreview };
