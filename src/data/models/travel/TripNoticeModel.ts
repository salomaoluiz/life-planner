import {
  TRAVEL_NOTICE_TYPES,
  TravelNoticeType,
  TripNotices,
  TripNoticeUpcoming,
} from "@domain/entities/travel/TripNoticeEntities";

type Json = Record<string, unknown>;

// Spec 157 section 7. Tolerant: a missing type is on, a missing list is empty.
class TripNoticeModel {
  static toNotices(data: Json): TripNotices {
    const types = (data.types ?? {}) as Json;

    return {
      muted: data.muted === true,
      timeZone: String(data.timeZone ?? ""),
      types: Object.fromEntries(
        TRAVEL_NOTICE_TYPES.map((type) => [type, types[type] !== false]),
      ) as Record<TravelNoticeType, boolean>,
      upcoming: (Array.isArray(data.upcoming)
        ? (data.upcoming as Json[])
        : []
      ).map((item) => TripNoticeModel.toUpcoming(item)),
    };
  }

  static toUpcoming(data: Json): TripNoticeUpcoming {
    return {
      anticipated: data.anticipated === true,
      bookingId: String(data.bookingId ?? ""),
      event: data.event === "END" ? "END" : "START",
      eventLocal: String(data.eventLocal ?? ""),
      fireAtLocal: String(data.fireAtLocal ?? ""),
      offsetKey: String(data.offsetKey ?? ""),
      subtitle: String(data.subtitle ?? ""),
      title: String(data.title ?? ""),
    };
  }
}

export default TripNoticeModel;
