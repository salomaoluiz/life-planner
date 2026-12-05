export interface BudgetCategory {
  archived: boolean;
  color: string;
  icon: string;
  id: string;
  name: string;
}

export interface BudgetFigures {
  estimated: number;
  planned: number;
  spent: number;
}

export interface BudgetLine extends BudgetFigures {
  amount: number;
  categoryId: string;
  // Child categories with rows that count on this line (names in `categories`).
  childHint: string[];
  id: string;
  // Spec 147: the line counts in the daily allowance.
  inDaily: boolean;
  position: number;
  // A child category has a line of its own.
  restOfSubtree: boolean;
  state: BudgetState;
  usedBp: number;
}

export interface BudgetOther extends BudgetFigures {
  amount: null | number;
  state: BudgetState;
  usedBp: null | number;
}

// Spec 146: the budget of a trip. Amounts are BRL cents, shares are basis points.
export type BudgetState = "NONE" | "OK" | "OVER" | "WARNING";

export interface BudgetSuggestions {
  categories: BudgetCategory[];
  pastTrips: string[];
  usedInTrip: string[];
}

export interface BudgetTotal extends BudgetFigures {
  amount: number;
  approxMissing: number;
  destinationRemaining?: {
    amount: number;
    currency: string;
    rate: string;
    rateDate: string;
  };
  remaining: number;
  state: BudgetState;
  usedBp: number;
}

export interface TripBudget {
  lines: BudgetLine[];
  other: BudgetOther;
  // Spec 147: Others counts in the daily allowance.
  otherInDaily: boolean;
  // Spec 147 FR 19: what the budget gives per day of the trip.
  perDay: { daily: number; days: number; total: number };
  total: BudgetTotal;
  updatedAt: string;
}

export interface TripBudgetResult {
  budget: null | TripBudget;
  categories: BudgetCategory[];
  readOnly: boolean;
}
