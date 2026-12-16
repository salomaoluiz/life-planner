import {
  TripCategoryLookup,
  TripExpense,
} from "@domain/entities/travel/TripExpenseEntities";

// Spec 147: the day panel of a trip in progress. Amounts are BRL cents, shares are basis points.
export type TripDay = TripDayAvailable | TripDayUnavailable;

export interface TripDayAllowance {
  amount: number;
  // Display only: what is left (or the excess when over) at the rate of the day.
  destination?: {
    amount: number;
    currency: string;
    rate: string;
    rateDate: string;
  };
  leftToday: number;
  spentToday: number;
  usedBp: number;
}

export interface TripDayAvailable {
  allowance: null | TripDayAllowance;
  approxMissing: number;
  available: true;
  categories: TripCategoryLookup[];
  date: string;
  dayNumber: number;
  // One entry per day from the start to today (empty in summary mode).
  days: TripDayPace[];
  daysLeft: number;
  exhaustedBy: null | number;
  fallback: null | { averagePerDay?: number; spentToday: number };
  outsideDaily: { categoryIds: string[]; spentToday: number };
  readOnly: boolean;
  state: TripDayState;
  today: { count: number; rows: TripExpense[] };
  totalDays: number;
  // Spec 162 FR 19: the wallets of the trip the caller reads, with their balance and the value at the average cost.
  wallets: TripDayWallet[];
}

export interface TripDayPace {
  date: string;
  spent: number;
}

export type TripDayReason = "AFTER_END" | "BEFORE_START" | "NOT_IN_PROGRESS";

export type TripDayState = "EXHAUSTED" | "NO_DAILY" | "OK" | "OVER" | "WARNING";

export interface TripDayUnavailable {
  available: false;
  reason: TripDayReason;
}

export interface TripDayWallet {
  accountId: string;
  approxBrl: number;
  balance: number;
  name: string;
}
