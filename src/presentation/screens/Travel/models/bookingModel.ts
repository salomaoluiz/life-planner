import {
  BookingEvent,
  BookingKind,
  BookingStatus,
  TripBooking,
} from "@domain/entities/travel/TripBookingEntities";

import { daysBetween } from "./tripDates";

export interface BookingDateGroup {
  date: string;
  items: { booking: TripBooking; index: number }[];
  // Day number inside the trip, absent for a date outside it.
  number?: number;
}

export interface BookingEventItem {
  date: string;
  event: BookingEvent;
  label: BookingEventLabel;
  time?: string;
}

export type BookingEventLabel =
  | "ARRIVAL"
  | "CHECK_IN"
  | "CHECK_OUT"
  | "DEPARTURE"
  | "END"
  | "PICK_UP"
  | "RETURN"
  | "START";

export type PaymentLine =
  | { amount: number; kind: "left" }
  | { amount: number; kind: "paid" }
  | { amount: number; kind: "paidMore" }
  | { kind: "cancelled" }
  | { kind: "none" }
  | { kind: "paidOff" }
  | { kind: "payAtProperty" };

type EventSource = Pick<TripBooking, "end" | "kind" | "start" | "status"> & {
  start: TripBooking["start"];
};

const ICONS: Record<BookingKind, string> = {
  [BookingKind.ACTIVITY]: "ticket-confirmation",
  [BookingKind.CAR_RENTAL]: "car",
  [BookingKind.FLIGHT]: "airplane",
  [BookingKind.INSURANCE]: "shield-check",
  [BookingKind.LODGING]: "bed",
  [BookingKind.OTHER]: "bookmark",
  [BookingKind.TRANSPORT]: "train",
};

// Mirror of the API `BookingEvents` (spec 151 FR 17), so the form can say what lands in the itinerary before saving.
function bookingEvents(
  booking: Pick<TripBooking, "end" | "kind" | "start">,
): BookingEventItem[] {
  function start(label: BookingEventLabel): BookingEventItem {
    return {
      date: booking.start.date,
      event: BookingEvent.START,
      label,
      time: booking.start.time,
    };
  }
  function end(label: BookingEventLabel): BookingEventItem[] {
    if (!booking.end) {
      return [];
    }

    return [
      {
        date: booking.end.date,
        event: BookingEvent.END,
        label,
        time: booking.end.time,
      },
    ];
  }
  function endIfOtherDay(label: BookingEventLabel): BookingEventItem[] {
    return booking.end && booking.end.date !== booking.start.date
      ? end(label)
      : [];
  }

  switch (booking.kind) {
    case BookingKind.ACTIVITY:
      return [start("START")];
    case BookingKind.CAR_RENTAL:
      return [start("PICK_UP"), ...end("RETURN")];
    case BookingKind.FLIGHT:
    case BookingKind.TRANSPORT:
      return [start("DEPARTURE"), ...endIfOtherDay("ARRIVAL")];
    case BookingKind.INSURANCE:
      return [];
    case BookingKind.LODGING:
      return [start("CHECK_IN"), ...end("CHECK_OUT")];
    default:
      return [start("START"), ...endIfOtherDay("END")];
  }
}

// FR 10: no part of the booking is inside the trip dates.
function isOutsideTrip(
  booking: Pick<TripBooking, "end" | "start">,
  tripStart: string,
  tripEnd: string,
): boolean {
  return (
    booking.start.date > tripEnd ||
    (booking.end?.date ?? booking.start.date) < tripStart
  );
}

function itineraryEvents(
  booking: EventSource,
  tripStart: string,
  tripEnd: string,
): BookingEventItem[] {
  if (booking.status === BookingStatus.CANCELLED) {
    return [];
  }

  return bookingEvents(booking).filter(
    (event) => event.date >= tripStart && event.date <= tripEnd,
  );
}

// What the form shows and asks per type (FR 3 table).
function kindFields(kind: BookingKind) {
  return {
    endLabelKey: kind in END_KEYS ? kind : "default",
    endRequired: [
      BookingKind.CAR_RENTAL,
      BookingKind.INSURANCE,
      BookingKind.LODGING,
    ].includes(kind),
    hasEnd: kind !== BookingKind.ACTIVITY,
    hasFlightNumber: kind === BookingKind.FLIGHT,
    hasPlaces: [
      BookingKind.CAR_RENTAL,
      BookingKind.FLIGHT,
      BookingKind.TRANSPORT,
    ].includes(kind),
    hasTimes: kind !== BookingKind.INSURANCE,
    startLabelKey: kind in START_KEYS ? kind : "default",
    supplierKey: kind in SUPPLIER_KEYS ? kind : "default",
  };
}
const END_KEYS: Record<string, true> = {
  CAR_RENTAL: true,
  FLIGHT: true,
  INSURANCE: true,
  LODGING: true,
  OTHER: true,
  TRANSPORT: true,
};
const START_KEYS: Record<string, true> = { ...END_KEYS, ACTIVITY: true };
const SUPPLIER_KEYS: Record<string, true> = {
  CAR_RENTAL: true,
  FLIGHT: true,
  INSURANCE: true,
  LODGING: true,
  TRANSPORT: true,
};

// FR 3: the end after the start (or the same day with a missing time).
function areDatesValid(
  kind: BookingKind,
  start: { date: string; time?: string },
  end?: { date: string; time?: string },
): boolean {
  if (!end) {
    return !kindFields(kind).endRequired;
  }
  if (end.date !== start.date) {
    return end.date > start.date;
  }

  return !start.time || !end.time || end.time > start.time;
}

// The event label of a booking item (FR 18): "Check-in", "Departure"...
function eventLabelOf(
  kind: BookingKind,
  event: BookingEvent,
): BookingEventLabel {
  const first = event === BookingEvent.START;

  switch (kind) {
    case BookingKind.CAR_RENTAL:
      return first ? "PICK_UP" : "RETURN";
    case BookingKind.FLIGHT:
    case BookingKind.TRANSPORT:
      return first ? "DEPARTURE" : "ARRIVAL";
    case BookingKind.LODGING:
      return first ? "CHECK_IN" : "CHECK_OUT";
    default:
      return first ? "START" : "END";
  }
}

// FR 21: bookings by date ("WED, 14 APR · DAY 1"), the ones outside the trip without a day number. The list comes
// sorted by the API.
function groupByDate(
  bookings: TripBooking[],
  tripStart: string,
  tripEnd: string,
): BookingDateGroup[] {
  const groups: BookingDateGroup[] = [];

  bookings.forEach((booking, index) => {
    const known = groups.find((group) => group.date === booking.start.date);

    if (known) {
      known.items.push({ booking, index });

      return;
    }

    const inside =
      booking.start.date >= tripStart && booking.start.date <= tripEnd;

    groups.push({
      date: booking.start.date,
      items: [{ booking, index }],
      number: inside
        ? daysBetween(tripStart, booking.start.date) + 1
        : undefined,
    });
  });

  return groups;
}

// "0930" / "9:30" typed by hand become `09:30`; anything that is not a time is kept as typed.
function normalizeTime(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length <= 2) {
    return value.includes(":") ? `${digits}:` : digits;
  }

  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

// FR 14 / 21: what the card shows beside the amount.
function paymentLine(booking: TripBooking): PaymentLine {
  const { payments } = booking;

  if (booking.status === BookingStatus.CANCELLED) {
    return payments.paid > 0
      ? { amount: payments.paid, kind: "paid" }
      : { kind: "cancelled" };
  }
  if (payments.leftToPay === undefined) {
    return payments.paid + payments.scheduled > 0
      ? { amount: payments.paid, kind: "paid" }
      : { kind: "none" };
  }
  if (payments.leftToPay > 0) {
    return booking.payAtProperty && payments.paid === 0
      ? { kind: "payAtProperty" }
      : { amount: payments.leftToPay, kind: "left" };
  }

  return payments.leftToPay === 0
    ? { kind: "paidOff" }
    : { amount: -payments.leftToPay, kind: "paidMore" };
}

// FR 4: the "+ Return" prefill of the next flight leg.
function returnLeg(booking: TripBooking, tripEnd: string) {
  return {
    confirmationCode: booking.confirmationCode,
    from: booking.to,
    startDate: tripEnd,
    supplier: booking.supplier,
    to: booking.from,
    travelers: booking.travelers,
  };
}

// FR 2: the title the form suggests per type.
function suggestTitle(draft: {
  flightNumber?: string;
  from?: string;
  kind: BookingKind;
  supplier?: string;
  to?: string;
}): string {
  const route = draft.from && draft.to ? `${draft.from} → ${draft.to}` : "";

  if (draft.kind === BookingKind.FLIGHT) {
    return [route, draft.flightNumber].filter(Boolean).join(" · ");
  }
  if (draft.kind === BookingKind.TRANSPORT && route) {
    return route;
  }

  return draft.supplier ?? "";
}

export {
  areDatesValid,
  bookingEvents,
  ICONS as bookingIcons,
  eventLabelOf,
  groupByDate,
  isOutsideTrip,
  itineraryEvents,
  kindFields,
  normalizeTime,
  paymentLine,
  returnLeg,
  suggestTitle,
};
