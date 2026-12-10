export interface CalendarFile {
  filename: string;
  text: string;
}

// Spec 153: the private calendar link of the user on a trip, and the files of the calendar.
export type CalendarLocale = "en-US" | "pt-BR";

export interface TripCalendarFeed {
  createdAt: string;
  id: string;
  includeItinerary: boolean;
  includeTrip: boolean;
  lastFetchedAt: null | string;
  locale: CalendarLocale;
  // `/api/v1/travel/calendar/<token>.ics`, relative to the API origin.
  path: string;
  rotatedAt: null | string;
}

export interface TripCalendarState {
  eventCount: number;
  feed: null | TripCalendarFeed;
  subscribeTargets: { google: boolean };
}
