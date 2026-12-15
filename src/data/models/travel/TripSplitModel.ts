import TripSettlementModel from "@data/models/travel/TripSettlementModel";
import {
  SettlementWaiveResult,
  SettlementWriteResult,
} from "@domain/entities/travel/TripSettlementResults";
import {
  BulkSharesResult,
  GuestExpenseResult,
  ShareMode,
  SharePerson,
  ShareResult,
  ShareState,
  ShareTargetKind,
  SplitDefaultRule,
  SplitGroup,
  SplitItem,
  SplitItemsPage,
  SplitPerson,
  SplitTotals,
  TravelerSharesUsage,
  TripSplit,
} from "@domain/entities/travel/TripSplitEntities";

type Json = Record<string, unknown>;

// Spec 159 section 7. Nulls of the API stay null; a split that is not available carries only `available`/`enabled`.
class TripSplitModel {
  static toBulk(data: Json): BulkSharesResult {
    return { changed: Number(data.changed ?? 0) };
  }

  static toConflicts(data: Json): TravelerSharesUsage[] {
    return ((data.travelers as Json[]) ?? []).map((item) => ({
      id: String(item.id),
      name: String(item.name ?? ""),
      paidCount: Number(item.paidCount ?? 0),
      settlementCount: Number(item.settlementCount ?? 0),
      shareCount: Number(item.shareCount ?? 0),
    }));
  }

  static toGroup(data: Json): SplitGroup {
    return {
      key: String(data.key),
      name: (data.name as null | string) ?? null,
      net: Number(data.net),
      paid: Number(data.paid),
      paidOut: Number(data.paidOut ?? 0),
      received: Number(data.received ?? 0),
      settled: data.settled === true,
      share: Number(data.share),
      splitNet: Number(data.splitNet ?? data.net),
      travelerIds: (data.travelerIds as string[]) ?? [],
    };
  }

  static toGuest(data: Json): GuestExpenseResult {
    return {
      expenseId: String(data.expenseId),
      item: TripSplitModel.toItem(data.item as Json),
    };
  }

  static toItem(data: Json): SplitItem {
    const target = data.target as Json;

    return {
      ...(data.amount === undefined ? {} : { amount: Number(data.amount) }),
      amountBrl: Number(data.amountBrl),
      amountsAdjusted: data.amountsAdjusted === true,
      categoryId: (data.categoryId as null | string) ?? null,
      ...(data.currency === undefined
        ? {}
        : { currency: data.currency as string }),
      date: String(data.date),
      description: String(data.description),
      estimated: data.estimated === true,
      ...(data.fxRate === undefined
        ? {}
        : { fxRate: data.fxRate as null | string }),
      mode: (data.mode as null | ShareMode) ?? null,
      ourShare: Number(data.ourShare ?? 0),
      ...(data.paidByTravelerId === undefined
        ? {}
        : { paidByTravelerId: data.paidByTravelerId as string }),
      parts: data.parts
        ? {
            shared: Number((data.parts as Json).shared),
            total: Number((data.parts as Json).total),
          }
        : null,
      payer: String(data.payer),
      people: ((data.people as Json[]) ?? []).map(TripSplitModel.toPerson),
      projected: data.projected === true,
      state: data.state as ShareState,
      target: {
        id: String(target.id),
        kind: target.kind as ShareTargetKind,
      },
    };
  }

  static toItems(data: Json): SplitItemsPage {
    return {
      items: ((data.items as Json[]) ?? []).map(TripSplitModel.toItem),
      nextCursor: (data.nextCursor as null | string) ?? null,
    };
  }

  static toPerson(data: Json): SharePerson {
    return {
      amount: data.amount === null ? null : Number(data.amount),
      part: Number(data.part),
      travelerId: String(data.travelerId),
      weight: data.weight === null ? null : Number(data.weight),
    };
  }

  // Spec 160: a settlement write answers the settlement(s) AND the split summary after it.
  static toSettlementWaive(data: Json): SettlementWaiveResult {
    return {
      items: ((data.items as Json[]) ?? []).map(TripSettlementModel.toItem),
      split: TripSplitModel.toSplit(data.split as Json),
    };
  }

  static toSettlementWrite(data: Json): SettlementWriteResult {
    return {
      item: TripSettlementModel.toItem(data.item as Json),
      split: TripSplitModel.toSplit(data.split as Json),
    };
  }

  static toShare(data: Json): ShareResult {
    return {
      item: TripSplitModel.toItem(data.item as Json),
      shareId: String(data.shareId),
    };
  }

  static toSplit(data: Json): TripSplit {
    const totals = data.totals as Json | undefined;

    return {
      available: data.available === true,
      counts: data.counts as TripSplit["counts"],
      defaultRule: data.defaultRule as SplitDefaultRule | undefined,
      enabled: data.enabled === true,
      groups: ((data.groups as Json[]) ?? []).map(TripSplitModel.toGroup),
      missingRate: (data.missingRate as string[]) ?? [],
      people: ((data.people as Json[]) ?? []).map(
        (item): SplitPerson => ({
          paid: Number(item.paid),
          share: Number(item.share),
          travelerId: String(item.travelerId),
        }),
      ),
      settlement: data.settlement
        ? TripSettlementModel.toSummary(data.settlement as Json)
        : undefined,
      totals: totals
        ? ({
            divided: Number(totals.divided),
            estimatedCount: Number(totals.estimatedCount),
            householdCost: Number(totals.householdCost),
            paidByOthers: Number(totals.paidByOthers),
            projectedShared: Number(totals.projectedShared),
          } satisfies SplitTotals)
        : undefined,
    };
  }
}

export default TripSplitModel;
