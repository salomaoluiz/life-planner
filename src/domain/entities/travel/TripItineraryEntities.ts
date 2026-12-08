import {
  BookingEvent,
  ItineraryBooking,
  NextBooking,
} from "./TripBookingEntities";
import { PlaceCategoryLookup, PlacePriority } from "./TripPlaceEntities";

export enum ItineraryItemKind {
  BOOKING = "BOOKING",
  NOTE = "NOTE",
  PLACE = "PLACE",
}

// Spec 150: the day-by-day itinerary of a trip. Dates are `YYYY-MM-DD`, times `HH:mm` (24 h).
export interface DayOrder {
  date: string;
  items: string[];
}

export interface Itinerary {
  // Spec 151: the bookings the booking items point at.
  bookings: ItineraryBooking[];
  canWrite: boolean;
  categories: PlaceCategoryLookup[];
  counts: ItineraryCounts;
  // Every date of the trip, in order, empty ones included.
  days: ItineraryDay[];
  // Items whose day left the trip dates, by date.
  outside: { date: string; items: ItineraryItem[] }[];
  places: ItineraryPlace[];
  // Ids of the places with no item on a date inside the trip.
  toSchedule: string[];
}

export interface ItineraryCounts {
  days: number;
  items: number;
  outside: number;
  planned: number;
  toSchedule: number;
}

export interface ItineraryDay {
  date: string;
  destinationId?: string;
  items: ItineraryItem[];
  number: number;
  title?: string;
}

export interface ItineraryItem {
  // Spec 151: set on booking items (edited in their booking).
  bookingId?: string;
  endTime?: string;
  event?: BookingEvent;
  id: string;
  kind: ItineraryItemKind;
  notes?: string;
  placeId?: string;
  startTime?: string;
  title?: string;
}

// What the itinerary needs of a place (the lookup, so no second read).
export interface ItineraryPlace {
  address?: string;
  categoryId?: string;
  destinationId?: string;
  id: string;
  mapsUrl?: string;
  name: string;
  openingHours?: string;
  priority: PlacePriority;
  visitedOn?: string;
}

// `?summary=true`: the trip detail section and the day panel block.
export interface ItinerarySummary {
  bookings: ItineraryBooking[];
  canWrite: boolean;
  categories: PlaceCategoryLookup[];
  counts: ItineraryCounts;
  // Items per date, inside and outside the trip dates (the trip form asks before moving the dates).
  dayCounts: Record<string, number>;
  nextBooking?: NextBooking;
  places: ItineraryPlace[];
  preview: ItineraryDay[];
  tomorrowFirst?: { name: string; startTime?: string };
}

export interface ItineraryWriteResult {
  days: DayOrder[];
  item: ItineraryItem;
}

export interface SavedItineraryDay {
  date: string;
  destinationId?: string;
  id: string;
  title?: string;
}
