// Spec 157: the notices of one trip for the requester (the personal mute and the next timed reminders).
export type TravelNoticeType =
  | "TRAVEL_BOOKING"
  | "TRAVEL_BUDGET"
  | "TRAVEL_DAY_EXPENSES"
  | "TRAVEL_PREPARATION"
  | "TRAVEL_STATUS";

export interface TripNotices {
  muted: boolean;
  timeZone: string;
  types: Record<TravelNoticeType, boolean>;
  upcoming: TripNoticeUpcoming[];
}

export interface TripNoticeUpcoming {
  anticipated: boolean;
  bookingId: string;
  event: "END" | "START";
  // `YYYY-MM-DDTHH:mm` in the time zone of the user.
  eventLocal: string;
  fireAtLocal: string;
  offsetKey: string;
  subtitle: string;
  title: string;
}

export const TRAVEL_NOTICE_TYPES: TravelNoticeType[] = [
  "TRAVEL_BOOKING",
  "TRAVEL_PREPARATION",
  "TRAVEL_STATUS",
  "TRAVEL_DAY_EXPENSES",
  "TRAVEL_BUDGET",
];
