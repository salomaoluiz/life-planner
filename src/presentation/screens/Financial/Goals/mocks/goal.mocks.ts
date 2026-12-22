import {
  GoalDetailEntity,
  GoalSourceEntity,
  GoalSummaryEntity,
  TripGoalCardEntity,
} from "@domain/entities/financial/GoalEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

const source: GoalSourceEntity = {
  accountId: "account-2",
  archived: false,
  cameIn: 50000,
  cap: 1000000,
  counted: 800000,
  id: "account-2",
  kind: "ACCOUNT",
  mode: "WHOLE_BALANCE",
  name: "Savings",
  rateMissing: false,
  value: 800000,
};

const assetSource: GoalSourceEntity = {
  archived: false,
  assetId: "asset-1",
  cameIn: 0,
  counted: 450000,
  id: "asset-1",
  kind: "ASSET",
  name: "Bond",
  rateMissing: false,
  value: 450000,
};

const summary: GoalSummaryEntity = {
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
  icon: "shield-outline",
  id: "goal-1",
  itemDay: 5,
  left: 1750000,
  monthsLeft: 13,
  name: "Emergency",
  originAccountId: "account-1",
  owner: OwnerType.USER,
  ownerId: "owner-1",
  percentBp: 4200,
  saved: 1250000,
  sources: [source, assetSource],
  state: "ON_TRACK",
  target: 3000000,
};

const detail: GoalDetailEntity = {
  ...summary,
  notes: null,
  overlaps: [],
};

const tripGoal: TripGoalCardEntity = {
  color: "#5B3FA8",
  deadline: "2027-04",
  icon: "airplane",
  percentBp: 7100,
  perMonth: 190000,
  saved: 1840000,
  state: "BEHIND",
  target: 2600000,
  tripId: "trip-1",
  tripName: "Japan",
};

export { assetSource, detail, source, summary, tripGoal };
