import {
  TripTravelerInput,
  TripTravelerKind,
} from "@domain/entities/travel/TripEntities";

// Names are compared ignoring case and accents, like the API does for the guests of a trip.
function foldName(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// FR 14, 17: a guest name is new when no guest of the trip has it already (any case or accent).
function isNewGuest(name: string, guests: string[]): boolean {
  const key = foldName(name);

  return key !== "" && !guests.some((guest) => foldName(guest) === key);
}

// FR 10: the order of the destinations is the order of the list; moving one swaps it with its neighbour.
function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;

  if (target < 0 || target >= list.length) {
    return list;
  }

  const next = [...list];

  [next[index], next[target]] = [next[target], next[index]];

  return next;
}

function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

// A date picker value as an ISO day (local components, the picker works in local time).
function toIsoDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

// FR 14: a member by user, a guest by name; the order is members first, then guests as typed.
function toTravelers(members: string[], guests: string[]): TripTravelerInput[] {
  return [
    ...members.map((userId) => ({
      kind: TripTravelerKind.MEMBER as const,
      userId,
    })),
    ...guests.map((name) => ({ kind: TripTravelerKind.GUEST as const, name })),
  ];
}

export { foldName, isNewGuest, moveItem, normalizeName, toIsoDay, toTravelers };
