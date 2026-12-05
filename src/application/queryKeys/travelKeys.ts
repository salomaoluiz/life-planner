// Spec 143: every travel query key lives here, under one root, so a trip write invalidates exactly the screens it moves.
type Key = string[];

const ROOT = "travel";

export const travelKeys = {
  all: (): Key => [ROOT],
  // Every expenses list: a finance write can move the rows linked to a trip.
  allExpenses: (): Key => [ROOT, "expenses"],
  // Spec 144: the expenses of a trip and the candidates of "Bring existing".
  candidates: (
    id: string,
    q: string,
    from: string,
    to: string,
    source: string,
  ): Key => [ROOT, "candidates", id, q, from, to, source],
  // Spec 145: the trips whose travel mode is on, the rate of a day and the estimated rows of a trip.
  estimated: (id: string): Key => [ROOT, "expenses", id, "estimated"],
  expenses: (id: string): Key => [ROOT, "expenses", id],
  // Spec 144: the trips the finance filter offers (current first, past, cancelled last).
  filterTrips: (): Key => [ROOT, "filterTrips"],
  fxRate: (currency: string, date: string): Key => [
    ROOT,
    "fxRate",
    currency,
    date,
  ],
  guests: (ownerId: string, q: string): Key => [ROOT, "guests", ownerId, q],
  travelMode: (): Key => [ROOT, "travelMode"],
  trip: (id: string): Key => [ROOT, "trip", id],
  trips: (group: string, ownerId: string, cancelled: boolean): Key => [
    ROOT,
    "trips",
    group,
    ownerId,
    String(cancelled),
  ],
};
