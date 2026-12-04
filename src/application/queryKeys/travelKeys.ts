// Spec 143: every travel query key lives here, under one root, so a trip write invalidates exactly the screens it moves.
type Key = string[];

const ROOT = "travel";

export const travelKeys = {
  all: (): Key => [ROOT],
  guests: (ownerId: string, q: string): Key => [ROOT, "guests", ownerId, q],
  trip: (id: string): Key => [ROOT, "trip", id],
  trips: (group: string, ownerId: string, cancelled: boolean): Key => [
    ROOT,
    "trips",
    group,
    ownerId,
    String(cancelled),
  ],
};
