// Spec 149: places of a trip, the places visited across trips and the place categories.
export enum PlacePriority {
  MAYBE = "MAYBE",
  MUST = "MUST",
  WANT = "WANT",
}

export interface PlaceCategoriesResult {
  items: PlaceCategory[];
  readOnly: boolean;
  suggestions: PlaceCategorySuggestion[];
}

export interface PlaceCategory {
  archived: boolean;
  color: string;
  icon: string;
  id: string;
  name: string;
  placeCount: number;
  suggestionKey?: string;
}

export interface PlaceCategoryLookup {
  archived: boolean;
  color: string;
  icon: string;
  id: string;
  name: string;
}

export interface PlaceCategorySuggestion {
  color: string;
  icon: string;
  key: string;
  name: string;
}

export interface PlaceCost {
  // Minor units (cents) of `currency`, per person.
  amount: number;
  currency: string;
}

export interface PlaceEstimate {
  // BRL cents.
  brl: number;
  missing: { amount: number; currency: string }[];
  stillToVisit: boolean;
}

export interface PlaceVisit {
  rating?: number;
  recommend?: boolean;
  // `YYYY-MM-DD`
  visitedOn: string;
}

export interface PlaceWriteResult {
  categories: PlaceCategoryLookup[];
  item: TripPlace;
}

export interface TripPlace {
  address?: string;
  categoryId?: string;
  cost?: PlaceCost;
  destinationId?: string;
  id: string;
  mapsUrl?: string;
  name: string;
  notes?: string;
  openingHours?: string;
  priority: PlacePriority;
  // Spec 150 FR 15: dates inside the trip where the place has an itinerary item (the full list only).
  scheduledOn?: string[];
  visit?: PlaceVisit;
}

export interface TripPlacesPage {
  canWrite: boolean;
  categories: PlaceCategoryLookup[];
  counts: { must: number; total: number; visited: number };
  estimate?: PlaceEstimate;
  items: TripPlace[];
}

export interface VisitedPlace {
  categoryId?: string;
  countryCode: string;
  destinationName: string;
  id: string;
  mapsUrl?: string;
  name: string;
  // The place note, so the list can say why it was or was not worth it.
  notes?: string;
  tripId: string;
  tripName: string;
  visit: PlaceVisit;
}

export interface VisitedPlacesPage {
  categories: PlaceCategoryLookup[];
  items: VisitedPlace[];
  nextCursor: null | string;
}
