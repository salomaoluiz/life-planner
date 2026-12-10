import {
  BookingKind,
  BookingStatus,
  TripBooking,
} from "@domain/entities/travel/TripBookingEntities";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  ItineraryDay,
  ItineraryItemKind,
} from "@domain/entities/travel/TripItineraryEntities";

const FEED_MAX_EVENTS = 1000;

interface CalendarCountInput {
  bookings: Pick<TripBooking, "end" | "kind" | "status">[];
  days: Pick<ItineraryDay, "date" | "items">[];
  includeItinerary: boolean;
  includeTrip: boolean;
  maxEvents?: number;
  trip: { endDate: string; startDate: string; status: TripStatus };
}

interface CalendarUrls {
  google: string;
  https: string;
  webcal: string;
}

// FR 2: insurance and cancelled bookings have no event; lodging and car rental have a check-in and a check-out (when
// the end date exists); every other booking is one event.
function bookingEventCount(
  booking: Pick<TripBooking, "end" | "kind" | "status">,
): number {
  if (
    booking.kind === BookingKind.INSURANCE ||
    booking.status === BookingStatus.CANCELLED
  ) {
    return 0;
  }
  if (
    booking.kind === BookingKind.LODGING ||
    booking.kind === BookingKind.CAR_RENTAL
  ) {
    return booking.end ? 2 : 1;
  }

  return 1;
}

// Spec 153 FR 14: the app builds the absolute URLs from its API base and the `path` the API returns.
function buildCalendarUrls(apiBase: string, path: string): CalendarUrls {
  const origin = apiBase.replace(/\/+$/, "").replace(/\/api(\/v\d+)?$/, "");
  const https = `${origin}${path}`;
  const webcal = https.replace(/^https?:/, "webcal:");

  return {
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    https,
    webcal,
  };
}

// The backend twin is `countTripCalendarEvents`: both sides run the same cases (spec 153 acceptance).
function countCalendarEvents(input: CalendarCountInput): number {
  if (input.trip.status === TripStatus.CANCELLED) {
    return 1;
  }

  const total =
    input.bookings.reduce(
      (sum, booking) => sum + bookingEventCount(booking),
      0,
    ) +
    (input.includeItinerary ? itineraryEventCount(input.days, input.trip) : 0) +
    (input.includeTrip ? 1 : 0);

  return Math.min(total, input.maxEvents ?? FEED_MAX_EVENTS);
}

// "5 minutes ago", "yesterday": the age of a calendar read, in the app language.
function formatAgo(iso: string, now: Date, languageTag: string): string {
  const seconds = Math.max(0, (now.getTime() - new Date(iso).getTime()) / 1000);
  const formatter = new Intl.RelativeTimeFormat(languageTag, {
    numeric: "auto",
  });

  if (seconds < 3600) {
    return formatter.format(-Math.max(1, Math.round(seconds / 60)), "minute");
  }
  if (seconds < 86400) {
    return formatter.format(-Math.round(seconds / 3600), "hour");
  }

  return formatter.format(-Math.round(seconds / 86400), "day");
}

// FR 6: items inside the trip dates and not from a booking; timed items are one event each, the untimed ones of a day
// make one all-day event.
function itineraryEventCount(
  days: CalendarCountInput["days"],
  trip: CalendarCountInput["trip"],
): number {
  return days
    .filter((day) => day.date >= trip.startDate && day.date <= trip.endDate)
    .reduce((sum, day) => {
      const items = day.items.filter(
        (item) => item.kind !== ItineraryItemKind.BOOKING,
      );
      const timed = items.filter((item) => !!item.startTime).length;

      return sum + timed + (items.length > timed ? 1 : 0);
    }, 0);
}

export type { CalendarCountInput, CalendarUrls };
export { buildCalendarUrls, countCalendarEvents, formatAgo };
