import { OwnerType } from "@domain/entities/user/OwnerEntity";

interface FinancialInboxUpcomingEntity {
  // `YYYY-MM` of the first and of the last month of the horizon.
  from: string;
  fxMissingCount: number;
  items: UpcomingInboxItemEntity[];
  origins: UpcomingInboxOriginEntity[];
  to: string;
  totals: UpcomingInboxTotalsEntity;
}
type UpcomingInboxBySource = Record<UpcomingInboxSource, number>;
type UpcomingInboxCurrentState = "DISCARDED" | "NONE" | "OPEN" | "RECORDED";

interface UpcomingInboxItemEntity {
  accountId: null | string;
  // Integer cents.
  amount: number;
  assetId: null | string;
  categoryId: null | string;
  // ISO instant of the calendar day the API sent.
  date: string;
  description: string;
  estimated: boolean;
  financing?: { amortization: number; fees: number; interest: number };
  key: string;
  kind: UpcomingInboxKind;
  // `YYYY-MM`
  month: string;
  originId: string;
  owner: OwnerType;
  ownerId: string;
  source: UpcomingInboxSource;
  toAccountId: null | string;
}

type UpcomingInboxKind = "CONTRIBUTION" | "EXPENSE" | "TRANSFER";

interface UpcomingInboxMonthTotalEntity {
  amount: number;
  bySource: UpcomingInboxBySource;
  count: number;
  month: string;
}

interface UpcomingInboxOriginEntity {
  amount: number;
  color: null | string;
  count: number;
  current: {
    inboxItemId: null | string;
    month: string;
    state: UpcomingInboxCurrentState;
  };
  estimated: boolean;
  firstMonth: null | string;
  icon: null | string;
  lastMonth: null | string;
  name: null | string;
  next: null | { amount: number; date: string; key: string };
  originId: string;
  ownerId: string;
  source: UpcomingInboxSource;
}

// Spec 172: the "To record" items of the 12 months after the current one. They are computed by the API, never stored.
type UpcomingInboxSource = "FINANCING" | "GOAL" | "REINVESTMENT";

interface UpcomingInboxTotalsEntity {
  amount: number;
  byMonth: UpcomingInboxMonthTotalEntity[];
  bySource: UpcomingInboxBySource;
  count: number;
}

export type {
  FinancialInboxUpcomingEntity,
  UpcomingInboxBySource,
  UpcomingInboxCurrentState,
  UpcomingInboxItemEntity,
  UpcomingInboxKind,
  UpcomingInboxMonthTotalEntity,
  UpcomingInboxOriginEntity,
  UpcomingInboxSource,
  UpcomingInboxTotalsEntity,
};
