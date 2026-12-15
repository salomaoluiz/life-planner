import {
  SettlementCandidates,
  SettlementFinanceMode,
  SettlementKind,
  SettlementsPage,
  SettlementSummary,
  TripSettlement,
} from "@domain/entities/travel/TripSettlementEntities";

type Json = Record<string, unknown>;

// Spec 160 section 7. Nulls of the API stay null; the money fields are numbers (minor units).
class TripSettlementModel {
  static toCandidates(data: Json): SettlementCandidates {
    const lookups = (data.lookups as Json) ?? {};

    return {
      accounts: (lookups.accounts as SettlementCandidates["accounts"]) ?? {},
      categories:
        (lookups.categories as SettlementCandidates["categories"]) ?? {},
      items: ((data.items as Json[]) ?? []).map((item) => ({
        accountId: String(item.accountId),
        categoryId: String(item.categoryId),
        date: String(item.date),
        description: String(item.description),
        id: String(item.id),
        value: Number(item.value),
      })),
    };
  }

  static toItem(data: Json): TripSettlement {
    const transaction = data.transaction as Json | null | undefined;

    return {
      amount: Number(data.amount),
      amountBrl: Number(data.amountBrl),
      canEdit: data.canEdit !== false,
      currency: String(data.currency),
      date: String(data.date),
      financeMode: data.financeMode as SettlementFinanceMode,
      from: (data.from as null | string) ?? null,
      fromTravelerIds: (data.fromTravelerIds as string[]) ?? [],
      fxRate: (data.fxRate as null | string) ?? null,
      fxRateSource: (data.fxRateSource as null | string) ?? null,
      id: String(data.id),
      internal: data.internal === true,
      kind: data.kind as SettlementKind,
      note: (data.note as null | string) ?? null,
      ...(data.overpaid === true ? { overpaid: true } : {}),
      to: (data.to as null | string) ?? null,
      toTravelerIds: (data.toTravelerIds as string[]) ?? [],
      transaction: transaction
        ? {
            accountId: (transaction.accountId as null | string) ?? null,
            accountName: (transaction.accountName as null | string) ?? null,
            id: String(transaction.id),
            redacted: transaction.redacted === true,
          }
        : null,
    };
  }

  static toPage(data: Json): SettlementsPage {
    return {
      items: ((data.items as Json[]) ?? []).map(TripSettlementModel.toItem),
      nextCursor: (data.nextCursor as null | string) ?? null,
    };
  }

  static toSummary(data: Json): SettlementSummary {
    const last = data.last as Json | null | undefined;

    return {
      allSettled: data.allSettled === true,
      count: Number(data.count ?? 0),
      last: last
        ? {
            amountBrl: Number(last.amountBrl),
            date: String(last.date),
            from: (last.from as null | string) ?? null,
            id: String(last.id),
            to: (last.to as null | string) ?? null,
          }
        : null,
      leftToSettle: Number(data.leftToSettle ?? 0),
      paid: Number(data.paid ?? 0),
      received: Number(data.received ?? 0),
      suggestion: ((data.suggestion as Json[]) ?? []).map((item) => ({
        amount: Number(item.amount),
        from: String(item.from),
        to: String(item.to),
      })),
    };
  }
}

export default TripSettlementModel;
