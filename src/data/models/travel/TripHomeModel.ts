import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  HomeMoment,
  HomePlacement,
  TripHome,
  TripHomeAfter,
  TripHomeBefore,
  TripHomeCard,
  TripHomeDuring,
  TripHomeLine,
  TripHomeTrip,
} from "@domain/entities/travel/TripHomeEntities";

import TripDayModel from "./TripDayModel";
import TripItineraryModel from "./TripItineraryModel";

type Json = Record<string, unknown>;

// Spec 154 section 7. A line kind the client does not know is dropped (V6a/V6c/V7b add theirs).
class TripHomeModel {
  static toAfter(data: Json): TripHomeAfter {
    const budget = data.budget as Json | null | undefined;

    return {
      approxMissing: Number(data.approxMissing ?? 0),
      bookingsLeftToPay: Number(data.bookingsLeftToPay ?? 0),
      budget: budget
        ? { total: Number(budget.total), usedBp: Number(budget.usedBp) }
        : null,
      daysSinceEnd: Number(data.daysSinceEnd ?? 0),
      estimatedCount: Number(data.estimatedCount ?? 0),
      lines: ((data.lines as Json[]) ?? []).flatMap(
        (line): TripHomeAfter["lines"] => {
          if (line.kind === "CLOSING") {
            return [
              {
                kind: "CLOSING" as const,
                pendingTotal: Number(line.pendingTotal ?? 0),
              },
            ];
          }

          return line.kind === "SETTLEMENT"
            ? [
                {
                  amount: Number(line.amount),
                  debtor: String(line.debtor),
                  debtorName: String(line.debtorName ?? ""),
                  householdOwes: line.householdOwes === true,
                  kind: "SETTLEMENT" as const,
                  moreCount: Number(line.moreCount ?? 0),
                },
              ]
            : [];
        },
      ),
      totalApproxBrl: Number(data.totalApproxBrl ?? 0),
    };
  }

  static toBefore(data: Json): TripHomeBefore {
    return {
      daysToStart: Number(data.daysToStart ?? 0),
      lines: ((data.lines as Json[]) ?? []).flatMap((line) =>
        TripHomeModel.toLine(line),
      ),
      started: data.started === true,
    };
  }

  static toCard(data: Json): TripHomeCard {
    return {
      after: data.after ? TripHomeModel.toAfter(data.after as Json) : undefined,
      before: data.before
        ? TripHomeModel.toBefore(data.before as Json)
        : undefined,
      during: data.during
        ? TripHomeModel.toDuring(data.during as Json)
        : undefined,
      moment: data.moment as HomeMoment,
      trip: TripHomeModel.toTrip(data.trip as Json),
    };
  }

  static toDuring(data: Json): TripHomeDuring {
    const itinerary = (data.itinerary as Json) ?? {};
    const lookups = (data.lookups as Json) ?? {};
    const next = itinerary.nextBooking as Json | undefined;
    const tomorrow = itinerary.tomorrowFirst as Json | undefined;

    return {
      bookings: TripItineraryModel.toBookings(lookups),
      cityDestinationId: data.cityDestinationId as string,
      day: TripDayModel.toTripDay(data.day as Json),
      dayNumber: Number(data.dayNumber),
      itinerary: {
        items: ((itinerary.items as Json[]) ?? []).map((item) =>
          TripItineraryModel.toItem(item),
        ),
        moreCount: Number(itinerary.moreCount ?? 0),
        nextBooking: next
          ? {
              bookingId: next.bookingId as string,
              date: next.date as string,
              event: next.event as never,
              time: typeof next.time === "string" ? next.time : undefined,
            }
          : undefined,
        tomorrowFirst: tomorrow
          ? {
              name: tomorrow.name as string,
              startTime:
                typeof tomorrow.startTime === "string"
                  ? tomorrow.startTime
                  : undefined,
            }
          : undefined,
      },
      places: TripItineraryModel.toPlaces(lookups),
      totalDays: Number(data.totalDays),
    };
  }

  static toHome(data: Json): TripHome {
    return {
      cards: ((data.cards as Json[]) ?? []).map((card) =>
        TripHomeModel.toCard(card),
      ),
      moreCount: Number(data.moreCount ?? 0),
      placement: (data.placement as HomePlacement | null) ?? null,
    };
  }

  static toLine(line: Json): TripHomeLine[] {
    switch (line.kind) {
      case "BOOKINGS":
        return [
          {
            kind: "BOOKINGS",
            leftToPay: Number(line.leftToPay ?? 0),
            toBook: Number(line.toBook ?? 0),
          },
        ];
      case "BUDGET":
        return [
          typeof line.total === "number"
            ? {
                kind: "BUDGET",
                total: line.total,
                usedBp: Number(line.usedBp ?? 0),
              }
            : { kind: "BUDGET", total: null },
        ];
      case "CHECKLIST":
        return [
          {
            done: Number(line.done ?? 0),
            kind: "CHECKLIST",
            late: Number(line.late ?? 0),
            nextDue:
              typeof line.nextDue === "string" ? line.nextDue : undefined,
            total: Number(line.total ?? 0),
          },
        ];
      case "CURRENCY":
        return [
          {
            currency: String(line.currency ?? ""),
            kind: "CURRENCY",
            left: Number(line.left ?? 0),
            todayRate: String(line.todayRate ?? ""),
          },
        ];
      case "ITINERARY":
        return [
          {
            kind: "ITINERARY",
            plannedDays: Number(line.plannedDays),
            totalDays: Number(line.totalDays),
          },
        ];
      case "PLACES":
        return [
          {
            count: Number(line.count),
            kind: "PLACES",
            mustCount: Number(line.mustCount ?? 0),
          },
        ];
      case "SAVINGS":
        return [
          {
            kind: "SAVINGS",
            percentBp: Number(line.percentBp ?? 0),
            perMonth: Number(line.perMonth ?? 0),
            state: line.state === "BEHIND" ? "BEHIND" : "ON_TRACK",
          },
        ];
      case "WEATHER":
        return [
          {
            cities: Number(line.cities ?? 1),
            destinationId: String(line.destinationId ?? ""),
            kind: "WEATHER",
            max: Number(line.max ?? 0),
            min: Number(line.min ?? 0),
            rainDays: Number(line.rainDays ?? 0),
          },
        ];
      default:
        return [];
    }
  }

  static toTrip(data: Json): TripHomeTrip {
    return {
      canWrite: data.canWrite !== false,
      color: data.color as string,
      currency: typeof data.currency === "string" ? data.currency : undefined,
      destinations: ((data.destinations as Json[]) ?? []).map((item) => ({
        countryCode: item.countryCode as string,
        id: item.id as string,
        name: item.name as string,
      })),
      endDate: data.endDate as string,
      icon: data.icon as string,
      id: data.id as string,
      name: data.name as string,
      startDate: data.startDate as string,
      status: data.status as TripStatus,
    };
  }
}

export default TripHomeModel;
