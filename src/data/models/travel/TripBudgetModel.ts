import {
  BudgetCategory,
  BudgetLine,
  BudgetOther,
  BudgetState,
  BudgetSuggestions,
  BudgetTotal,
  TripBudget,
  TripBudgetResult,
} from "@domain/entities/travel/TripBudgetEntities";

type Json = Record<string, unknown>;

// Spec 146 section 7: amounts in cents, shares in basis points, a missing budget is `null`.
class TripBudgetModel {
  static toCategory(data: Json): BudgetCategory {
    return {
      archived: data.archived === true,
      color: data.color as string,
      icon: data.icon as string,
      id: data.id as string,
      name: data.name as string,
    };
  }

  static toLine(data: Json): BudgetLine {
    return {
      amount: Number(data.amount),
      categoryId: data.categoryId as string,
      childHint: (data.childHint as string[]) ?? [],
      estimated: Number(data.estimated),
      id: data.id as string,
      inDaily: data.inDaily !== false,
      planned: Number(data.planned),
      position: Number(data.position),
      restOfSubtree: data.restOfSubtree === true,
      spent: Number(data.spent),
      state: data.state as BudgetState,
      usedBp: Number(data.usedBp),
    };
  }

  static toResult(data: Json): TripBudgetResult {
    const budget = data.budget as Json | null;
    const lookups = data.lookups as undefined | { categories?: Json[] };

    return {
      budget: budget ? TripBudgetModel.toTripBudget(budget) : null,
      categories: (lookups?.categories ?? []).map((item) =>
        TripBudgetModel.toCategory(item),
      ),
      readOnly: data.readOnly === true,
    };
  }

  // The `PUT` body: the lines in the order shown, `null` when Others has no amount.
  static toSaveBody(
    lines: { amount: number; categoryId: string; inDaily: boolean }[],
    otherAmount: null | number,
    otherInDaily: boolean,
  ): Json {
    return {
      lines: lines.map(({ amount, categoryId, inDaily }) => ({
        amount,
        categoryId,
        inDaily,
      })),
      otherAmount,
      otherInDaily,
    };
  }

  static toSuggestions(data: Json): BudgetSuggestions {
    const lookups = data.lookups as undefined | { categories?: Json[] };

    return {
      categories: (lookups?.categories ?? []).map((item) =>
        TripBudgetModel.toCategory(item),
      ),
      pastTrips: (data.pastTrips as string[]) ?? [],
      usedInTrip: (data.usedInTrip as string[]) ?? [],
    };
  }

  static toTripBudget(data: Json): TripBudget {
    const other = data.other as Json;
    const total = data.total as Json;
    const perDay = data.perDay as Json | undefined;

    return {
      lines: ((data.lines as Json[]) ?? []).map((line) =>
        TripBudgetModel.toLine(line),
      ),
      other: {
        amount: other.amount === null ? null : Number(other.amount),
        estimated: Number(other.estimated),
        planned: Number(other.planned),
        spent: Number(other.spent),
        state: other.state as BudgetState,
        usedBp: other.usedBp === null ? null : Number(other.usedBp),
      } satisfies BudgetOther,
      otherInDaily: data.otherInDaily !== false,
      perDay: {
        daily: Number(perDay?.daily ?? 0),
        days: Number(perDay?.days ?? 0),
        total: Number(perDay?.total ?? 0),
      },
      total: {
        amount: Number(total.amount),
        approxMissing: Number(total.approxMissing),
        destinationRemaining: total.destinationRemaining
          ? (total.destinationRemaining as BudgetTotal["destinationRemaining"])
          : undefined,
        estimated: Number(total.estimated),
        planned: Number(total.planned),
        remaining: Number(total.remaining),
        spent: Number(total.spent),
        state: total.state as BudgetState,
        usedBp: Number(total.usedBp),
      } satisfies BudgetTotal,
      updatedAt: data.updatedAt as string,
    };
  }
}

export default TripBudgetModel;
