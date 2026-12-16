import {
  TripDay,
  TripDayAllowance,
  TripDayReason,
  TripDayState,
} from "@domain/entities/travel/TripDayEntities";
import { TripCategoryLookup } from "@domain/entities/travel/TripExpenseEntities";

import TripExpenseModel from "./TripExpenseModel";

type Json = Record<string, unknown>;

// Spec 147 section 7: `available: false` carries only the reason; summary mode leaves the rows and the strip out.
class TripDayModel {
  static toAllowance(data: Json): TripDayAllowance {
    return {
      amount: Number(data.amount),
      destination: data.destination
        ? (data.destination as TripDayAllowance["destination"])
        : undefined,
      leftToday: Number(data.leftToday),
      spentToday: Number(data.spentToday),
      usedBp: Number(data.usedBp),
    };
  }

  static toTripDay(data: Json): TripDay {
    if (data.available !== true) {
      return {
        available: false,
        reason: data.reason as TripDayReason,
      };
    }

    const today = (data.today as Json | undefined) ?? {};
    const lookups = (data.lookups as Json | undefined) ?? {};
    const fallback = data.fallback as Json | null | undefined;
    const outside = (data.outsideDaily as Json | undefined) ?? {};

    return {
      allowance: data.allowance
        ? TripDayModel.toAllowance(data.allowance as Json)
        : null,
      approxMissing: Number(data.approxMissing ?? 0),
      available: true,
      categories: ((lookups.categories as TripCategoryLookup[]) ?? []).map(
        (category) => ({
          color: category.color,
          icon: category.icon,
          id: category.id,
          name: category.name,
        }),
      ),
      date: data.date as string,
      dayNumber: Number(data.dayNumber),
      days: ((data.days as Json[]) ?? []).map((day) => ({
        date: day.date as string,
        spent: Number(day.spent),
      })),
      daysLeft: Number(data.daysLeft),
      exhaustedBy:
        data.exhaustedBy === null || data.exhaustedBy === undefined
          ? null
          : Number(data.exhaustedBy),
      fallback: fallback
        ? {
            averagePerDay:
              fallback.averagePerDay === undefined
                ? undefined
                : Number(fallback.averagePerDay),
            spentToday: Number(fallback.spentToday),
          }
        : null,
      outsideDaily: {
        categoryIds: (outside.categoryIds as string[]) ?? [],
        spentToday: Number(outside.spentToday ?? 0),
      },
      readOnly: data.readOnly === true,
      state: data.state as TripDayState,
      today: {
        count: Number(today.count ?? 0),
        rows: ((today.rows as Json[]) ?? []).map((row) =>
          TripExpenseModel.toExpense(row),
        ),
      },
      totalDays: Number(data.totalDays),
      wallets: ((data.wallets as Json[]) ?? []).map((item) => ({
        accountId: item.accountId as string,
        approxBrl: Number(item.approxBrl),
        balance: Number(item.balance),
        name: item.name as string,
      })),
    };
  }
}

export default TripDayModel;
