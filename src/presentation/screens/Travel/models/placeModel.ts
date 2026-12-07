import { TripDestination } from "@domain/entities/travel/TripEntities";
import {
  PlaceCategoryLookup,
  PlacePriority,
  TripPlace,
} from "@domain/entities/travel/TripPlaceEntities";

export interface PlaceFilters {
  categoryId?: string;
  priority?: PlacePriority;
  q: string;
  tab: PlaceTab;
}

export interface PlaceGroup {
  // The destination id, or `none` for the places with no destination.
  key: string;
  places: TripPlace[];
  title?: string;
}

export type PlaceTab = "all" | "done" | "todo";

const PRIORITY_RANK: Record<PlacePriority, number> = {
  [PlacePriority.MAYBE]: 2,
  [PlacePriority.MUST]: 0,
  [PlacePriority.WANT]: 1,
};
const NAME_LIMIT = 80;
const MAPS_PLACE_PATH = /\/maps\/place\/([^/@?#]+)/i;
const SHORT_HOSTS = ["maps.app.goo.gl", "goo.gl"];

// Spec 149 FR 7: "Open in Maps" opens the saved link, else a search with the name, the address, the destination and
// the country (in the current language), joined by ", ". Pure; the client only opens the URL.
function buildMapsUrl(
  place: Pick<TripPlace, "address" | "mapsUrl" | "name">,
  where: { country?: string; destination?: string },
): string {
  if (place.mapsUrl) {
    return place.mapsUrl;
  }

  const parts = [place.name, place.address, where.destination, where.country]
    .map((part) => part?.trim())
    .filter((part): part is string => !!part);

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(", "))}`;
}

function byPriorityThenName(a: TripPlace, b: TripPlace): number {
  return (
    PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
    a.name.localeCompare(b.name)
  );
}

function categoryOf(
  place: Pick<TripPlace, "categoryId">,
  categories: PlaceCategoryLookup[],
): PlaceCategoryLookup | undefined {
  return categories.find((category) => category.id === place.categoryId);
}

// FR 13: the date the Visited modal proposes: today inside the trip, the end date once it ended, otherwise today.
function defaultVisitDate(
  trip: { endDate: string; startDate: string },
  today: string,
): string {
  if (today > trip.endDate) {
    return trip.endDate;
  }

  return today;
}

// FR 15: tabs All / Not visited / Visited, one category, one priority, a name search (case and accent insensitive).
function filterPlaces(places: TripPlace[], filters: PlaceFilters): TripPlace[] {
  const term = foldText(filters.q);

  return places.filter(
    (place) =>
      (filters.tab === "all" ||
        (filters.tab === "done") === (place.visit !== undefined)) &&
      (!filters.categoryId || place.categoryId === filters.categoryId) &&
      (!filters.priority || place.priority === filters.priority) &&
      (!term || foldText(place.name).includes(term)),
  );
}

function foldText(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// FR 15: grouped by destination in the trip order, then "no destination"; inside a group by priority then name.
function groupPlaces(
  places: TripPlace[],
  destinations: TripDestination[],
): PlaceGroup[] {
  const groups: PlaceGroup[] = destinations.flatMap((destination) => {
    const list = places.filter(
      (place) => place.destinationId === destination.id,
    );

    return list.length > 0 && destination.id
      ? [
          {
            key: destination.id,
            places: [...list].sort(byPriorityThenName),
            title: destination.name,
          },
        ]
      : [];
  });
  const known = new Set(destinations.map((destination) => destination.id));
  const loose = places.filter(
    (place) => !place.destinationId || !known.has(place.destinationId),
  );

  return loose.length > 0
    ? [...groups, { key: "none", places: [...loose].sort(byPriorityThenName) }]
    : groups;
}

// FR 8: a long link with `/maps/place/<segment>/` gives the name (`+` is a space, URI decoded, trimmed, 80 at most); a
// short link is kept and the name stays to be typed; anything else says nothing.
function nameFromMapsUrl(url: string): {
  kind: "long" | "none" | "short";
  name?: string;
} {
  const value = url.trim();

  try {
    const parsed = new URL(value);

    if (SHORT_HOSTS.includes(parsed.hostname.toLowerCase())) {
      return { kind: "short" };
    }

    const match = MAPS_PLACE_PATH.exec(parsed.pathname);

    if (!match) {
      return { kind: "none" };
    }

    const name = decodeURIComponent(match[1].replace(/\+/g, " "))
      .trim()
      .slice(0, NAME_LIMIT)
      .trim();

    return name ? { kind: "long", name } : { kind: "none" };
  } catch {
    return { kind: "none" };
  }
}

// A cost typed as a decimal ("15,50") in minor units; `undefined` when empty or not a number.
function parseCostInput(
  value: string,
  fractionDigits: number,
): number | undefined {
  const text = value.trim().replace(/\s/g, "").replace(",", ".");

  if (!text || !/^\d+(\.\d+)?$/.test(text)) {
    return undefined;
  }

  return Math.round(Number(text) * 10 ** fractionDigits);
}

// FR 16: "category · cost · hours".
function placeMeta(parts: (string | undefined)[]): string {
  return parts.filter((part): part is string => !!part).join(" · ");
}

// The picker filters the categories by what is typed (accent and case insensitive).
function searchCategories<T extends { name: string }>(
  items: T[],
  q: string,
): T[] {
  const term = foldText(q);

  return term
    ? items.filter((item) => foldText(item.name).includes(term))
    : items;
}

function stars(rating?: number): string {
  return rating ? "★".repeat(rating) : "";
}

export {
  buildMapsUrl,
  categoryOf,
  defaultVisitDate,
  filterPlaces,
  foldText,
  groupPlaces,
  nameFromMapsUrl,
  parseCostInput,
  placeMeta,
  searchCategories,
  stars,
};

// Spec 149 FR 9: the color swatches and icons the category editor offers (icons are names of the shared catalog).
const PLACE_ICONS = [
  "food",
  "art",
  "flower",
  "shopping",
  "tour",
  "glass-cocktail",
  "beach",
  "bus",
  "camera",
  "church",
  "music",
  "coffee",
  "bed",
  "bank",
  "airplane",
];

// The index of the first card of each group (cards are numbered across the groups for their test ids).
function startIndexes(sizes: number[]): number[] {
  return sizes.map((_size, index) =>
    sizes.slice(0, index).reduce((sum, size) => sum + size, 0),
  );
}

// The destination field value that means "no destination", and the minimum ratings the visited filter offers.
const NO_DESTINATION = "none";
const RATING_CHOICES = [0, 3, 4, 5] as const;

export { NO_DESTINATION, PLACE_ICONS, RATING_CHOICES, startIndexes };
