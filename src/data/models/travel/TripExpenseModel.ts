import {
  TripCategoryLookup,
  TripCurrencyTotal,
  TripExpense,
  TripExpenseKind,
  TripExpensesPage,
  TripGroupType,
  TripLinkCandidate,
  TripLinkCandidatesPage,
} from "@domain/entities/travel/TripExpenseEntities";

type Json = Record<string, unknown>;

// Spec 144 section 7: omitted fields are absent, never null.
class TripExpenseModel {
  static toCandidate(data: Json): TripLinkCandidate {
    const frequency = data.frequency as Json | undefined;

    return {
      currency: data.currency as string,
      date: data.date as string,
      description: data.description as string,
      frequency: frequency
        ? {
            interval: Number(frequency.interval),
            unit: frequency.unit as string,
          }
        : undefined,
      groupId: data.groupId as string,
      groupType: data.groupType as TripGroupType,
      installmentCount:
        typeof data.installmentCount === "number"
          ? data.installmentCount
          : undefined,
      projected: data.projected === true,
      sourceName: optionalString(data.sourceName),
      value: Number(data.value),
    };
  }

  static toCandidatesPage(data: Json): TripLinkCandidatesPage {
    return {
      items: ((data.items as Json[]) ?? []).map((item) =>
        TripExpenseModel.toCandidate(item),
      ),
      nextCursor: optionalString(data.nextCursor) ?? null,
    };
  }

  static toExpense(data: Json): TripExpense {
    const installment = data.installment as Json | undefined;
    const occurrence = data.occurrence as Json | undefined;
    const payer = data.payer as Json | undefined;

    return {
      canOpen: data.canOpen === true,
      canRemove: data.canRemove === true,
      categoryId: data.categoryId as string,
      currency: data.currency as string,
      date: data.date as string,
      description: data.description as string,
      groupId: data.groupId as string,
      groupType: data.groupType as TripGroupType,
      id: data.id as string,
      installment: installment
        ? {
            count: Number(installment.count),
            number: Number(installment.number),
          }
        : undefined,
      kind: data.kind as TripExpenseKind,
      occurrence: occurrence
        ? { number: Number(occurrence.number) }
        : undefined,
      outsideTotal: data.outsideTotal === true,
      payer: payer
        ? { id: payer.id as string, name: payer.name as string }
        : undefined,
      personal: data.personal === true,
      projected: data.projected === true,
      sourceName: optionalString(data.sourceName),
      value: Number(data.value),
    };
  }

  static toExpensesPage(data: Json): TripExpensesPage {
    const lookups = (data.lookups as Json | undefined) ?? {};

    return {
      categories: ((lookups.categories as Json[]) ?? []).map(
        (item): TripCategoryLookup => ({
          color: item.color as string,
          icon: item.icon as string,
          id: item.id as string,
          name: item.name as string,
        }),
      ),
      count: Number(data.count ?? 0),
      items: ((data.items as Json[]) ?? []).map((item) =>
        TripExpenseModel.toExpense(item),
      ),
      nextCursor: optionalString(data.nextCursor) ?? null,
      totals: ((data.totals as Json[]) ?? []).map(
        (item): TripCurrencyTotal => ({
          currency: item.currency as string,
          planned: Number(item.planned),
          spent: Number(item.spent),
        }),
      ),
    };
  }
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default TripExpenseModel;
