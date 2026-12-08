import {
  BookingCandidate,
  BookingCandidatesPage,
  BookingDetail,
  BookingKind,
  BookingPayment,
  BookingStatus,
  BookingTotals,
  BookingTravelers,
  BookingWhen,
  TripBooking,
  TripBookingsPage,
} from "@domain/entities/travel/TripBookingEntities";
import { TripGroupType } from "@domain/entities/travel/TripExpenseEntities";

type Json = Record<string, unknown>;

// Spec 151 section 7: absent optional fields are omitted by the API (spec 079 style).
class TripBookingModel {
  static toBooking(data: Json): TripBooking {
    const payments = (data.payments as Json | undefined) ?? {};
    const total = data.total as Json | undefined;

    return {
      address: text(data.address),
      attachmentCount:
        typeof data.attachmentCount === "number"
          ? data.attachmentCount
          : undefined,
      confirmationCode: text(data.confirmationCode),
      destinationId: text(data.destinationId),
      end: toWhen(data.end as Json | undefined),
      flightNumber: text(data.flightNumber),
      from: text(data.from),
      id: data.id as string,
      itineraryDays: (data.itineraryDays as number[]) ?? [],
      kind: data.kind as BookingKind,
      notes: text(data.notes),
      outsideTrip: data.outsideTrip === true,
      payAtProperty: data.payAtProperty === true,
      payments: {
        approx: payments.approx === true,
        count: Number(payments.count ?? 0),
        leftToPay:
          typeof payments.leftToPay === "number"
            ? payments.leftToPay
            : undefined,
        paid: Number(payments.paid ?? 0),
        scheduled: Number(payments.scheduled ?? 0),
      },
      phone: text(data.phone),
      start: toWhen(data.start as Json) as BookingWhen,
      status: data.status as BookingStatus,
      supplier: text(data.supplier),
      title: data.title as string,
      to: text(data.to),
      total: total
        ? { amount: Number(total.amount), currency: total.currency as string }
        : undefined,
      travelers: toTravelers(data.travelers as Json | undefined),
      url: text(data.url),
    };
  }

  static toCandidates(data: Json): BookingCandidatesPage {
    return {
      items: ((data.items as Json[]) ?? []).map(
        (item): BookingCandidate => ({
          currency: item.currency as string,
          date: item.date as string,
          description: item.description as string,
          groupId: item.groupId as string,
          groupType: item.groupType as TripGroupType,
          installmentCount:
            typeof item.installmentCount === "number"
              ? item.installmentCount
              : undefined,
          inTrip: item.inTrip === true,
          projected: item.projected === true,
          sourceName: text(item.sourceName),
          value: Number(item.value),
        }),
      ),
      nextCursor: text(data.nextCursor) ?? null,
    };
  }

  static toDetail(data: Json): BookingDetail {
    return {
      canWrite: data.canWrite !== false,
      item: TripBookingModel.toBooking(data.item as Json),
      payments: ((data.payments as Json[]) ?? []).map(
        (item): BookingPayment => ({
          approx: item.approx === true,
          canUnlink: item.canUnlink === true,
          currency: item.currency as string,
          date: item.date as string,
          description: item.description as string,
          groupId: item.groupId as string,
          groupType: item.groupType as TripGroupType,
          installmentCount:
            typeof item.installmentCount === "number"
              ? item.installmentCount
              : undefined,
          payerName: text(item.payerName),
          projected: item.projected === true,
          readOnly: item.readOnly === true,
          state: item.state as "PAID" | "SCHEDULED",
          value: Number(item.value),
          valueInBooking: Number(item.valueInBooking),
        }),
      ),
    };
  }

  static toPage(data: Json): TripBookingsPage {
    const totals = (data.totals as Json | undefined) ?? {};

    return {
      canWrite: data.canWrite !== false,
      items: ((data.items as Json[]) ?? []).map((item) =>
        TripBookingModel.toBooking(item),
      ),
      preview: ((data.preview as Json[]) ?? []).map((item) =>
        TripBookingModel.toBooking(item),
      ),
      totals: {
        approx: totals.approx === true,
        count: Number(totals.count ?? 0),
        leftToPayBrl: Number(totals.leftToPayBrl ?? 0),
        paidBrl: Number(totals.paidBrl ?? 0),
        payAtProperty: Number(totals.payAtProperty ?? 0),
        toBook: Number(totals.toBook ?? 0),
        totalBrl: Number(totals.totalBrl ?? 0),
      } satisfies BookingTotals,
    };
  }

  static toWrite(data: Json): TripBooking {
    return TripBookingModel.toBooking(data.item as Json);
  }
}

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}
function toTravelers(data: Json | undefined): BookingTravelers {
  return data?.all === false
    ? { all: false, ids: (data.ids as string[]) ?? [] }
    : { all: true };
}
function toWhen(data: Json | undefined): BookingWhen | undefined {
  return data
    ? { date: data.date as string, time: text(data.time) }
    : undefined;
}

export default TripBookingModel;
