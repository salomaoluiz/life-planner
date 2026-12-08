import {
  BookingEvent,
  BookingKind,
  BookingStatus,
  ItineraryBooking,
} from "@domain/entities/travel/TripBookingEntities";
import {
  DayOrder,
  Itinerary,
  ItineraryCounts,
  ItineraryDay,
  ItineraryItem,
  ItineraryItemKind,
  ItineraryPlace,
  ItinerarySummary,
  ItineraryWriteResult,
  SavedItineraryDay,
} from "@domain/entities/travel/TripItineraryEntities";
import {
  PlaceCategoryLookup,
  PlacePriority,
} from "@domain/entities/travel/TripPlaceEntities";

type Json = Record<string, unknown>;

// Spec 150 section 7: absent optional fields are omitted by the API (spec 079 style).
class TripItineraryModel {
  static toDay(data: Json): DayOrder {
    return {
      date: data.date as string,
      items: (data.items as string[]) ?? [],
    };
  }

  static toDayRow(data: Json): ItineraryDay {
    return {
      date: data.date as string,
      destinationId: text(data.destinationId),
      items: ((data.items as Json[]) ?? []).map((item) =>
        TripItineraryModel.toItem(item),
      ),
      number: data.number as number,
      title: text(data.title),
    };
  }

  static toItem(data: Json): ItineraryItem {
    return {
      bookingId: text(data.bookingId),
      endTime: text(data.endTime),
      event: text(data.event) as BookingEvent | undefined,
      id: data.id as string,
      kind: data.kind as ItineraryItemKind,
      notes: text(data.notes),
      placeId: text(data.placeId),
      startTime: text(data.startTime),
      title: text(data.title),
    };
  }

  static toItinerary(data: Json): Itinerary {
    const lookups = (data.lookups as Json) ?? {};

    return {
      bookings: TripItineraryModel.toBookings(lookups),
      canWrite: data.canWrite !== false,
      categories: TripItineraryModel.toCategories(lookups),
      counts: data.counts as ItineraryCounts,
      days: ((data.days as Json[]) ?? []).map((day) =>
        TripItineraryModel.toDayRow(day),
      ),
      outside: ((data.outside as Json[]) ?? []).map((group) => ({
        date: group.date as string,
        items: ((group.items as Json[]) ?? []).map((item) =>
          TripItineraryModel.toItem(item),
        ),
      })),
      places: TripItineraryModel.toPlaces(lookups),
      toSchedule: (data.toSchedule as string[]) ?? [],
    };
  }

  static toSavedDay(data: Json): null | SavedItineraryDay {
    const day = data.day as Json | undefined;

    return day
      ? {
          date: day.date as string,
          destinationId: text(day.destinationId),
          id: day.id as string,
          title: text(day.title),
        }
      : null;
  }

  static toSummary(data: Json): ItinerarySummary {
    const lookups = (data.lookups as Json) ?? {};
    const tomorrow = data.tomorrowFirst as Json | undefined;

    const next = data.nextBooking as Json | undefined;

    return {
      bookings: TripItineraryModel.toBookings(lookups),
      canWrite: data.canWrite !== false,
      categories: TripItineraryModel.toCategories(lookups),
      counts: data.counts as ItineraryCounts,
      dayCounts: (data.dayCounts as Record<string, number>) ?? {},
      nextBooking: next
        ? {
            bookingId: next.bookingId as string,
            date: next.date as string,
            event: next.event as BookingEvent,
            time: text(next.time),
          }
        : undefined,
      places: TripItineraryModel.toPlaces(lookups),
      preview: ((data.preview as Json[]) ?? []).map((day) =>
        TripItineraryModel.toDayRow(day),
      ),
      tomorrowFirst: tomorrow
        ? {
            name: tomorrow.name as string,
            startTime: text(tomorrow.startTime),
          }
        : undefined,
    };
  }

  static toWrite(data: Json): { day: DayOrder; item: ItineraryItem } {
    return {
      day: TripItineraryModel.toDay(data.day as Json),
      item: TripItineraryModel.toItem(data.item as Json),
    };
  }

  static toWriteMove(data: Json): ItineraryWriteResult {
    return {
      days: ((data.days as Json[]) ?? []).map((day) =>
        TripItineraryModel.toDay(day),
      ),
      item: TripItineraryModel.toItem(data.item as Json),
    };
  }

  private static toBookings(lookups: Json): ItineraryBooking[] {
    return ((lookups.bookings as Json[]) ?? []).map((item) => ({
      attachmentCount:
        typeof item.attachmentCount === "number"
          ? item.attachmentCount
          : undefined,
      confirmationCode: text(item.confirmationCode),
      flightNumber: text(item.flightNumber),
      from: text(item.from),
      id: item.id as string,
      kind: item.kind as BookingKind,
      leftToPay:
        typeof item.leftToPay === "number" ? item.leftToPay : undefined,
      status: item.status as BookingStatus,
      title: item.title as string,
      to: text(item.to),
    }));
  }

  private static toCategories(lookups: Json): PlaceCategoryLookup[] {
    return ((lookups.categories as Json[]) ?? []).map((item) => ({
      archived: false,
      color: item.color as string,
      icon: item.icon as string,
      id: item.id as string,
      name: item.name as string,
    }));
  }

  private static toPlaces(lookups: Json): ItineraryPlace[] {
    return ((lookups.places as Json[]) ?? []).map((item) => ({
      address: text(item.address),
      categoryId: text(item.categoryId),
      destinationId: text(item.destinationId),
      id: item.id as string,
      mapsUrl: text(item.mapsUrl),
      name: item.name as string,
      openingHours: text(item.openingHours),
      priority: item.priority as PlacePriority,
      visitedOn: text((item.visit as Json | undefined)?.visitedOn),
    }));
  }
}

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default TripItineraryModel;
