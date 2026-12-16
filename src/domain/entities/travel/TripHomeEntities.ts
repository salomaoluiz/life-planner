import {
  ItineraryBooking,
  NextBooking,
} from "@domain/entities/travel/TripBookingEntities";
import { TripDay } from "@domain/entities/travel/TripDayEntities";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  ItineraryItem,
  ItineraryPlace,
} from "@domain/entities/travel/TripItineraryEntities";

// Spec 154: the trip cards of the Home, from `GET /travel/home`. Amounts are BRL cents, shares are basis points.
export type HomeMoment = "AFTER" | "BEFORE" | "DURING";

export type HomePlacement = "AFTER_INVESTMENTS" | "TOP";

export interface TripHome {
  cards: TripHomeCard[];
  // Qualifying trips beyond the cards shown.
  moreCount: number;
  // The server decides; the client never recomputes it.
  placement: HomePlacement | null;
}

export interface TripHomeAfter {
  approxMissing: number;
  bookingsLeftToPay: number;
  budget: null | { total: number; usedBp: number };
  daysSinceEnd: number;
  estimatedCount: number;
  // Spec 160 FR 24: "Left to settle", first, only while something is open.
  lines: (TripHomeClosingLine | TripHomeSettlementLine)[];
  totalApproxBrl: number;
}

export interface TripHomeBefore {
  daysToStart: number;
  // Only the kinds this client knows, in the order the server sent.
  lines: TripHomeLine[];
  started: boolean;
}

export interface TripHomeCard {
  after?: TripHomeAfter;
  before?: TripHomeBefore;
  during?: TripHomeDuring;
  moment: HomeMoment;
  trip: TripHomeTrip;
}

// Spec 163 FR 21: "Closing: N items left", first while the closing has pending items.
export interface TripHomeClosingLine {
  kind: "CLOSING";
  pendingTotal: number;
}

export interface TripHomeDuring {
  bookings: ItineraryBooking[];
  cityDestinationId: string;
  day: TripDay;
  dayNumber: number;
  itinerary: {
    items: ItineraryItem[];
    moreCount: number;
    nextBooking?: NextBooking;
    tomorrowFirst?: { name: string; startTime?: string };
  };
  places: ItineraryPlace[];
  totalDays: number;
}

// Spec 155: `total` 0 asks to create the checklist; `late` and `nextDue` follow the pending items.
export type TripHomeLine =
  | {
      cities: number;
      destinationId: string;
      kind: "WEATHER";
      max: number;
      min: number;
      rainDays: number;
    }
  | { count: number; kind: "PLACES"; mustCount: number }
  | { currency: string; kind: "CURRENCY"; left: number; todayRate: string }
  | {
      done: number;
      kind: "CHECKLIST";
      late: number;
      nextDue?: string;
      total: number;
    }
  // Spec 161 FR 22: right after the checklist; `BEHIND` warns.
  | { kind: "BOOKINGS"; leftToPay: number; toBook: number }
  | { kind: "BUDGET"; total: null }
  | { kind: "BUDGET"; total: number; usedBp: number }
  // Spec 158 FR 24: the stored forecast of the next 16 days (`cities` > 1: several cities folded together).
  // Spec 162 FR 27: what is still to buy of the currency plan, right after the savings line.
  | { kind: "ITINERARY"; plannedDays: number; totalDays: number }
  | {
      kind: "SAVINGS";
      percentBp: number;
      perMonth: number;
      state: "BEHIND" | "ON_TRACK";
    };

export type TripHomeLineKind = TripHomeLine["kind"];

export interface TripHomeSettlementLine {
  amount: number;
  debtor: string;
  debtorName: string;
  householdOwes: boolean;
  kind: "SETTLEMENT";
  moreCount: number;
}

export interface TripHomeTrip {
  canWrite: boolean;
  color: string;
  currency?: string;
  destinations: { countryCode: string; id: string; name: string }[];
  endDate: string;
  icon: string;
  id: string;
  name: string;
  startDate: string;
  status: TripStatus;
}
