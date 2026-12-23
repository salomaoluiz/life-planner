import {
  FinancialInboxUpcomingEntity,
  UpcomingInboxBySource,
  UpcomingInboxCurrentState,
  UpcomingInboxItemEntity,
  UpcomingInboxKind,
  UpcomingInboxMonthTotalEntity,
  UpcomingInboxOriginEntity,
  UpcomingInboxSource,
} from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { calendarDateToIso } from "./calendarDate";

type Json = Record<string, unknown>;

// API shape of `GET /v1/finance/inbox/upcoming` and of the `upcomingOrigins` of the inbox list (spec 172).
// Money stays in cents.
class FinancialInboxUpcomingModel {
  static empty(): FinancialInboxUpcomingEntity {
    return {
      from: "",
      fxMissingCount: 0,
      items: [],
      origins: [],
      to: "",
      totals: {
        amount: 0,
        byMonth: [],
        bySource: emptyBySource(),
        count: 0,
      },
    };
  }

  static fromJSON(data: Json): FinancialInboxUpcomingEntity {
    const totals = (data.totals ?? {}) as Json;

    return {
      from: String(data.from ?? ""),
      fxMissingCount: Number(data.fxMissingCount ?? 0),
      items: toArray(data.items).map((item) =>
        FinancialInboxUpcomingModel.itemFromJSON(item),
      ),
      origins: FinancialInboxUpcomingModel.originsFromJSON(data.origins),
      to: String(data.to ?? ""),
      totals: {
        amount: Number(totals.amount ?? 0),
        byMonth: toArray(totals.byMonth).map(monthTotalFromJSON),
        bySource: bySourceFromJSON(totals.bySource),
        count: Number(totals.count ?? 0),
      },
    };
  }

  static itemFromJSON(data: Json): UpcomingInboxItemEntity {
    const financing = data.financing as Json | undefined;

    return {
      accountId: nullableString(data.accountId),
      amount: Number(data.amount ?? 0),
      assetId: nullableString(data.assetId),
      categoryId: nullableString(data.categoryId),
      date: calendarDateToIso(String(data.date ?? "")),
      description: String(data.description ?? ""),
      estimated: data.estimated === true,
      financing: financing
        ? {
            amortization: Number(financing.amortization ?? 0),
            fees: Number(financing.fees ?? 0),
            interest: Number(financing.interest ?? 0),
          }
        : undefined,
      key: String(data.key ?? ""),
      kind: data.kind as UpcomingInboxKind,
      month: String(data.month ?? ""),
      originId: String(data.originId ?? ""),
      owner: data.owner as OwnerType,
      ownerId: String(data.ownerId ?? ""),
      source: data.source as UpcomingInboxSource,
      toAccountId: nullableString(data.toAccountId),
    };
  }

  static originsFromJSON(data: unknown): UpcomingInboxOriginEntity[] {
    return toArray(data).map((origin) => {
      const next = origin.next as Json | null | undefined;
      const current = (origin.current ?? {}) as Json;

      return {
        amount: Number(origin.amount ?? 0),
        color: nullableString(origin.color),
        count: Number(origin.count ?? 0),
        current: {
          inboxItemId: nullableString(current.inboxItemId),
          month: String(current.month ?? ""),
          state: (current.state ?? "NONE") as UpcomingInboxCurrentState,
        },
        estimated: origin.estimated === true,
        firstMonth: nullableString(origin.firstMonth),
        icon: nullableString(origin.icon),
        lastMonth: nullableString(origin.lastMonth),
        name: nullableString(origin.name),
        next: next
          ? {
              amount: Number(next.amount ?? 0),
              date: calendarDateToIso(String(next.date ?? "")),
              key: String(next.key ?? ""),
            }
          : null,
        originId: String(origin.originId ?? ""),
        ownerId: String(origin.ownerId ?? ""),
        source: origin.source as UpcomingInboxSource,
      };
    });
  }
}

function bySourceFromJSON(value: unknown): UpcomingInboxBySource {
  const data = (value ?? {}) as Json;

  return {
    FINANCING: Number(data.FINANCING ?? 0),
    GOAL: Number(data.GOAL ?? 0),
    REINVESTMENT: Number(data.REINVESTMENT ?? 0),
  };
}

function emptyBySource(): UpcomingInboxBySource {
  return { FINANCING: 0, GOAL: 0, REINVESTMENT: 0 };
}

function monthTotalFromJSON(data: Json): UpcomingInboxMonthTotalEntity {
  return {
    amount: Number(data.amount ?? 0),
    bySource: bySourceFromJSON(data.bySource),
    count: Number(data.count ?? 0),
    month: String(data.month ?? ""),
  };
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

function toArray(value: unknown): Json[] {
  return Array.isArray(value) ? (value as Json[]) : [];
}

export default FinancialInboxUpcomingModel;
