import { TripDestination } from "@domain/entities/travel/TripEntities";
import {
  ItineraryDay,
  ItineraryItem,
  ItineraryPlace,
} from "@domain/entities/travel/TripItineraryEntities";
import { PlacePriority } from "@domain/entities/travel/TripPlaceEntities";

import { daysBetween, formatDay } from "./tripDates";

export interface TimedItem {
  id: string;
  startTime?: string;
}

export interface ToScheduleGroup {
  // The destination id, or `none` for the places with no destination.
  key: string;
  places: ItineraryPlace[];
  title?: string;
}

// The "By the places of the day" option of the day editor (no city stored).
export const AUTO_CITY = "auto";
const MAX_ROUTE_PLACES = 10;
const MAX_CITIES = 2;
const LAT_LNG = /\/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),/;
const PRIORITY_RANK: Record<PlacePriority, number> = {
  [PlacePriority.MAYBE]: 2,
  [PlacePriority.MUST]: 0,
  [PlacePriority.WANT]: 1,
};

export type DateChangePlan =
  | { days: number; items: number; kind: "shrink" }
  | { items: number; keepOutside: number; kind: "shift" }
  | { kind: "none" };

// Spec 150 FR 16: "Route of the day" with the places of the day in order (NOTE items skipped, the same place twice in
// a row once), at most 10. Each stop is the `lat,lng` of a saved long Maps link, else the same text query as 149.
function buildDayRouteUrl(
  stops: { country?: string; destination?: string; place: ItineraryPlace }[],
): null | { truncated: boolean; url: string } {
  const unique = stops.filter(
    (stop, index) => index === 0 || stop.place.id !== stops[index - 1].place.id,
  );

  if (unique.length < 2) {
    return null;
  }

  const used = unique.slice(0, MAX_ROUTE_PLACES).map(stopOf);
  const middle = used.slice(1, -1);

  return {
    truncated: unique.length > MAX_ROUTE_PLACES,
    url:
      `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(used[0])}` +
      `&destination=${encodeURIComponent(used[used.length - 1])}` +
      (middle.length > 0
        ? `&waypoints=${middle.map(encodeURIComponent).join("|")}`
        : "") +
      "&travelmode=",
  };
}

// FR 2: the city of a day: the chosen one, else the destinations of its place items in item order, distinct, up to
// two then "+N" ("Lisbon · Sintra"); nothing without places.
function cityLabel(
  day: Pick<ItineraryDay, "destinationId" | "items">,
  places: ItineraryPlace[],
  destinations: TripDestination[],
): string {
  function named(id?: string): string | undefined {
    return destinations.find((destination) => destination.id === id)?.name;
  }

  if (day.destinationId && named(day.destinationId)) {
    return named(day.destinationId) as string;
  }

  const names = [
    ...new Set(
      day.items.flatMap((item) => {
        const name = named(
          places.find((place) => place.id === item.placeId)?.destinationId,
        );

        return name ? [name] : [];
      }),
    ),
  ];
  const shown = names.slice(0, MAX_CITIES).join(" · ");

  return names.length > MAX_CITIES
    ? `${shown} +${names.length - MAX_CITIES}`
    : shown;
}

// "qui, 15 abr" / "Thu, Apr 15": the short weekday and the day in the order of the language.
function dayHeading(date: string, languageTag: string, today: string): string {
  return `${weekdayShort(date, languageTag)}, ${formatDay(date, languageTag, today)}`;
}

// FR 14: the day picker lists the days whose city or places match the destination first, then all the others.
function dayPickerOrder(
  days: ItineraryDay[],
  places: ItineraryPlace[],
  place?: ItineraryPlace,
): ItineraryDay[] {
  function matches(day: ItineraryDay): boolean {
    return (
      !!place?.destinationId &&
      (day.destinationId === place.destinationId ||
        day.items.some(
          (item) =>
            places.find((entry) => entry.id === item.placeId)?.destinationId ===
            place.destinationId,
        ))
    );
  }

  return [...days.filter(matches), ...days.filter((day) => !matches(day))];
}

// FR 14: the day "Schedule on" starts at: today during the trip, else the first day whose city is the place's
// destination, else Day 1.
function defaultTargetDay(
  days: ItineraryDay[],
  today: string,
  place?: ItineraryPlace,
): string | undefined {
  if (days.some((day) => day.date === today)) {
    return today;
  }

  const byCity = days.find(
    (day) =>
      !!place?.destinationId && day.destinationId === place.destinationId,
  );

  return (byCity ?? days[0])?.date;
}

// FR 13: the places to schedule grouped by destination in the trip order, then "no destination"; inside a group MUST,
// WANT, MAYBE, then name.
function groupToSchedule(
  places: ItineraryPlace[],
  toSchedule: string[],
  destinations: TripDestination[],
): ToScheduleGroup[] {
  const pending = places
    .filter((place) => toSchedule.includes(place.id))
    .sort(
      (a, b) =>
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        a.name.localeCompare(b.name),
    );
  const groups = destinations.flatMap((destination) => {
    const list = pending.filter(
      (place) => place.destinationId === destination.id,
    );

    return list.length > 0 && destination.id
      ? [{ key: destination.id, places: list, title: destination.name }]
      : [];
  });
  const known = new Set(destinations.map((destination) => destination.id));
  const loose = pending.filter(
    (place) => !place.destinationId || !known.has(place.destinationId),
  );

  return loose.length > 0
    ? [...groups, { key: "none", places: loose }]
    : groups;
}

function insertAt<T>(list: T[], value: T, index: number): T[] {
  const at = Math.max(0, Math.min(index, list.length));

  return [...list.slice(0, at), value, ...list.slice(at)];
}

// FR 9 (keyboard and screen reader): "Move up" / "Move down" inside a day.
function moveWithin(ids: string[], id: string, direction: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + direction;

  if (from < 0 || to < 0 || to >= ids.length) {
    return ids;
  }

  const next = [...ids];

  next[from] = ids[to];
  next[to] = id;

  return next;
}

// FR 10 and 12: the same rule as the server (`ItineraryOrder.placeByTime`): right before the first item that starts
// later, else right after the last timed item, else `fallback`. `others` are the day's items without the one placed.
function placeByTime(
  others: TimedItem[],
  startTime: string | undefined,
  fallback: number,
): number {
  if (!startTime) {
    return fallback;
  }

  const later = others.findIndex(
    (item) => item.startTime !== undefined && item.startTime > startTime,
  );

  if (later >= 0) {
    return later;
  }

  const lastTimed = others.reduce(
    (found, item, index) => (item.startTime ? index : found),
    -1,
  );

  return lastTimed >= 0 ? lastTimed + 1 : fallback;
}

// Spec 150 FR 22: what a save of the trip dates must ask first. Same number of days with another start and items in
// the itinerary: "Move the itinerary too?" (with how many items would end up outside if they stay); days that left the
// trip and held items: "N days left the trip: M items go to Outside the trip dates". `dayCounts` = items per date.
function planDateChange(
  before: { endDate: string; startDate: string },
  after: { endDate: string; startDate: string },
  dayCounts: Record<string, number>,
): DateChangePlan {
  const dates = Object.entries(dayCounts).filter(([, count]) => count > 0);
  const total = dates.reduce((sum, [, count]) => sum + count, 0);

  if (total === 0) {
    return { kind: "none" };
  }

  const outside = dates.filter(
    ([date]) => date < after.startDate || date > after.endDate,
  );
  const sameLength =
    daysBetween(before.startDate, before.endDate) ===
    daysBetween(after.startDate, after.endDate);

  if (sameLength && before.startDate !== after.startDate) {
    return {
      items: total,
      keepOutside: outside.reduce((sum, [, count]) => sum + count, 0),
      kind: "shift",
    };
  }

  const left = outside.filter(
    ([date]) => date >= before.startDate && date <= before.endDate,
  );

  return left.length > 0
    ? {
        days: left.length,
        items: left.reduce((sum, [, count]) => sum + count, 0),
        kind: "shrink",
      }
    : { kind: "none" };
}

// FR 12: the neighbors shown in the "Position in Day N" preview.
function positionPreview(
  others: ItineraryItem[],
  startTime: string | undefined,
): { index: number; next?: ItineraryItem; previous?: ItineraryItem } {
  const index = placeByTime(others, startTime, others.length);

  return { index, next: others[index], previous: others[index - 1] };
}

function stopOf(stop: {
  country?: string;
  destination?: string;
  place: ItineraryPlace;
}): string {
  const found = stop.place.mapsUrl?.match(LAT_LNG);

  if (found) {
    return `${found[1]},${found[2]}`;
  }

  return [stop.place.name, stop.place.address, stop.destination, stop.country]
    .map((part) => part?.trim())
    .filter((part): part is string => !!part)
    .join(", ");
}

// "09:30–11:00", "09:30" or "—" for an item with no time.
function timeLabel(item: Pick<ItineraryItem, "endTime" | "startTime">): string {
  if (!item.startTime) {
    return "—";
  }

  return item.endTime ? `${item.startTime}–${item.endTime}` : item.startTime;
}

// FR 17: the day of the item is the date proposed in the 149 "Visited" modal.
function visitDateOfItem(day: string): string {
  return day;
}

// The short weekday of a `YYYY-MM-DD` ("qui", "Thu"), without a trailing dot.
function weekdayShort(date: string, languageTag: string): string {
  const [y, m, d] = date.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    timeZone: "UTC",
    weekday: "short",
  })
    .format(new Date(Date.UTC(y, m - 1, d)))
    .replace(/\./g, "");
}

export {
  buildDayRouteUrl,
  cityLabel,
  dayHeading,
  dayPickerOrder,
  defaultTargetDay,
  groupToSchedule,
  insertAt,
  moveWithin,
  placeByTime,
  planDateChange,
  positionPreview,
  timeLabel,
  visitDateOfItem,
  weekdayShort,
};
