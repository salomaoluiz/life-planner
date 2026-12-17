import { GeoStatus } from "@domain/entities/travel/TripWeatherEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 164 FR 5: how the estimated cost is typed (per trip or per person).
export enum TripEstimateMode {
  PER_PERSON = "PER_PERSON",
  TOTAL = "TOTAL",
}

// Spec 164 FR 9: IDEAS lists the trips with status IDEA, ordered by when.
export enum TripGroup {
  CURRENT = "CURRENT",
  IDEAS = "IDEAS",
  PAST = "PAST",
}

// Spec 143 FR 4, spec 164: IDEA is a trip without dates (a wishlist idea).
export enum TripStatus {
  CANCELLED = "CANCELLED",
  DONE = "DONE",
  IDEA = "IDEA",
  IN_PROGRESS = "IN_PROGRESS",
  PLANNING = "PLANNING",
}

export enum TripTravelerKind {
  GUEST = "GUEST",
  MEMBER = "MEMBER",
}

// Spec 164 FR 18: what stops a trip from going back to an idea.
export const TRIP_IDEA_BLOCKER_KINDS = [
  "EXPENSES",
  "BOOKINGS",
  "ITINERARY",
  "CHECKLIST",
  "PACKING",
  "BUDGET",
  "SAVINGS_GOAL",
  "WALLETS",
  "CURRENCY_PLAN",
  "SPLIT",
  "SETTLEMENTS",
] as const;
// Spec 164: a trip with exact dates (every status but IDEA).
export type PlannedTrip = Trip & { endDate: string; startDate: string };

// Spec 145 FR 4: an IN_PROGRESS trip whose travel mode is on for the caller.
export interface TravelMode {
  defaultTripId: null | string;
  trips: TravelModeTrip[];
  // Spec 162 FR 20: the wallets of the default trip (the expense form lists them first).
  walletAccountIds: string[];
}

export interface TravelModeState {
  available: boolean;
  enabled: boolean;
}

export interface TravelModeTrip {
  color: string;
  // Destination currency; `null` on a national trip.
  currency: null | string;
  endDate: string;
  icon: string;
  id: string;
  name: string;
  startDate: string;
}

// Dates are ISO days (`YYYY-MM-DD`); an idea has no dates (`undefined`).
export interface Trip {
  // Spec 163: when the trip was DONE with nothing pending ("Closed on").
  closedAt?: string;
  // Spec 163 FR 1: the closing exists today (from the last day, or a DONE trip).
  closingAvailable: boolean;
  color: string;
  // Only when the trip has a destination currency (USD, EUR); undefined means BRL only.
  currency?: string;
  destinations: TripDestination[];
  endDate?: string;
  // Spec 164 FR 6: derived estimate, present for every status.
  estimate: null | TripEstimate;
  icon: string;
  id: string;
  // Spec 164: the idea block exists only for status IDEA.
  idea?: TripIdea;
  // Spec 144: the rows linked to the trip (only on the detail read).
  linkedCount?: number;
  name: string;
  // Spec 164 FR 7: optional note, kept after planning.
  notes: null | string;
  owner: { id: string; type: OwnerType };
  // An archived family: nothing can be written.
  readOnly: boolean;
  startDate?: string;
  status: TripStatus;
  // FR 7: what the app suggests from the dates; the status never changes by itself.
  suggestedStatus?: TripStatus;
  travelers: TripTraveler[];
  // Spec 145: the caller's travel mode on this trip.
  travelMode: TravelModeState;
}

export interface TripCounts {
  cancelled: number;
  ideas: number;
  inProgress: number;
  past: number;
  upcoming: number;
}

export interface TripDestination {
  countryCode: string;
  // Spec 158: the city looked up for the weather ("Lisboa, Lisboa, Portugal"); read only, the API ignores it on writes.
  geoLabel?: string;
  geoStatus?: GeoStatus;
  // Spec 149: stable id; sending it back on edit keeps the places that point at the destination.
  id?: string;
  name: string;
}

// Spec 164 FR 6: the derived estimate of a trip or idea (BRL cents, half-up).
export interface TripEstimate {
  amount: number;
  mode: TripEstimateMode;
  perDay?: number;
  perPerson: number;
  total: number;
}

// Spec 164: the idea-only block of a trip view (detail and list cards).
export interface TripIdea {
  durationDays: null | number;
  placeCount: number;
  whenMonth: null | number;
  whenYear: null | number;
}

export interface TripIdeaBlocker {
  count: number;
  kind: TripIdeaBlockerKind;
}

export type TripIdeaBlockerKind = (typeof TRIP_IDEA_BLOCKER_KINDS)[number];

export interface TripPage {
  counts: TripCounts;
  items: Trip[];
  nextCursor: null | string;
}

export interface TripTraveler {
  // A guest that used to be a member (the API sets it when they leave the family).
  formerMember: boolean;
  id: string;
  kind: TripTravelerKind;
  name: string;
  userId?: string;
}

// A traveler as the forms send it: a member by user, a guest by name; `id` keeps the row of an existing traveler.
export type TripTravelerInput =
  | { id?: string; kind: TripTravelerKind.GUEST; name: string }
  | { id?: string; kind: TripTravelerKind.MEMBER; userId: string };

// Spec 164: every dated consumer narrows through this guard, never through `!`.
export function isPlannedTrip(trip: Trip): trip is PlannedTrip {
  return trip.status !== TripStatus.IDEA && !!trip.startDate && !!trip.endDate;
}
