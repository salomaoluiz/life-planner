import { TripGroupType } from "./TripExpenseEntities";

export enum BookingEvent {
  END = "END",
  START = "START",
}

// Spec 151: bookings of a trip. Dates are `YYYY-MM-DD`, times `HH:mm` local to the place; money is minor units.
export enum BookingKind {
  ACTIVITY = "ACTIVITY",
  CAR_RENTAL = "CAR_RENTAL",
  FLIGHT = "FLIGHT",
  INSURANCE = "INSURANCE",
  LODGING = "LODGING",
  OTHER = "OTHER",
  TRANSPORT = "TRANSPORT",
}

export enum BookingStatus {
  CANCELLED = "CANCELLED",
  CONFIRMED = "CONFIRMED",
  TO_BOOK = "TO_BOOK",
}

export interface BookingCandidate {
  currency: string;
  date: string;
  description: string;
  groupId: string;
  groupType: TripGroupType;
  installmentCount?: number;
  inTrip: boolean;
  projected?: boolean;
  sourceName?: string;
  value: number;
}

export interface BookingCandidatesPage {
  items: BookingCandidate[];
  nextCursor: null | string;
}

export interface BookingDetail {
  canWrite: boolean;
  item: TripBooking;
  payments: BookingPayment[];
}

// One linked group (transaction, installment plan, series or split) of a booking.
export interface BookingPayment {
  approx: boolean;
  canUnlink: boolean;
  currency: string;
  date: string;
  description: string;
  groupId: string;
  groupType: TripGroupType;
  installmentCount?: number;
  payerName?: string;
  projected?: boolean;
  readOnly: boolean;
  state: "PAID" | "SCHEDULED";
  value: number;
  valueInBooking: number;
}

export interface BookingPayments {
  approx: boolean;
  count: number;
  leftToPay?: number;
  paid: number;
  scheduled: number;
}

export interface BookingTotals {
  approx: boolean;
  count: number;
  leftToPayBrl: number;
  paidBrl: number;
  payAtProperty: number;
  toBook: number;
  totalBrl: number;
}

export type BookingTravelers = { all: false; ids: string[] } | { all: true };

export interface BookingWhen {
  date: string;
  time?: string;
}

// What an itinerary booking item shows (the lookup, so no second read).
export interface ItineraryBooking {
  attachmentCount?: number;
  confirmationCode?: string;
  flightNumber?: string;
  from?: string;
  id: string;
  kind: BookingKind;
  leftToPay?: number;
  status: BookingStatus;
  title: string;
  to?: string;
}

export interface NextBooking {
  bookingId: string;
  date: string;
  event: BookingEvent;
  time?: string;
}

export interface TripBooking {
  address?: string;
  attachmentCount?: number;
  confirmationCode?: string;
  destinationId?: string;
  end?: BookingWhen;
  flightNumber?: string;
  from?: string;
  id: string;
  itineraryDays: number[];
  kind: BookingKind;
  notes?: string;
  outsideTrip: boolean;
  payAtProperty: boolean;
  payments: BookingPayments;
  phone?: string;
  start: BookingWhen;
  status: BookingStatus;
  supplier?: string;
  title: string;
  to?: string;
  total?: { amount: number; currency: string };
  travelers: BookingTravelers;
  url?: string;
}

export interface TripBookingsPage {
  canWrite: boolean;
  items: TripBooking[];
  // Summary only: the cards of the trip detail.
  preview: TripBooking[];
  totals: BookingTotals;
}
