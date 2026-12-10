import {
  CalendarLocale,
  TripCalendarFeed,
  TripCalendarState,
} from "@domain/entities/travel/TripCalendarEntities";

type Json = Record<string, unknown>;

// Spec 153 section 7.
class TripCalendarModel {
  static toFeed(data: Json): TripCalendarFeed {
    return {
      createdAt: data.createdAt as string,
      id: data.id as string,
      includeItinerary: data.includeItinerary !== false,
      includeTrip: data.includeTrip !== false,
      lastFetchedAt: nullableString(data.lastFetchedAt),
      locale: (data.locale === "en-US" ? "en-US" : "pt-BR") as CalendarLocale,
      path: data.path as string,
      rotatedAt: nullableString(data.rotatedAt),
    };
  }

  static toState(data: Json): TripCalendarState {
    const feed = data.feed as Json | null | undefined;
    const targets = (data.subscribeTargets as Json | undefined) ?? {};

    return {
      eventCount: Number(data.eventCount ?? 0),
      feed: feed ? TripCalendarModel.toFeed(feed) : null,
      subscribeTargets: { google: targets.google === true },
    };
  }
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default TripCalendarModel;
