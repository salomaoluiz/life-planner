import { TranslationKeys } from "@presentation/i18n/types";

export type TravelSection = "trips";

export interface TravelSectionItem {
  icon: string;
  labelKey: TranslationKeys;
  path: string;
  section: TravelSection;
  testID: string;
}

// Spec 143 FR 25: Trips is a module with sections like Finances, Investments and Stock; this spec has one section.
// Later specs append theirs here (budget, places, itinerary...). Order = menu and picker order.
export const TRAVEL_SECTIONS: readonly TravelSectionItem[] = [
  {
    icon: "airplane",
    labelKey: "travel.sections.trips",
    path: "/travel",
    section: "trips",
    testID: "navigation-rail-travel-trips",
  },
];

// The trip detail (`/travel/trip/<id>`, singular so `/travel/<modal>` is never read as an id) belongs to My trips.
export function getTravelSection(pathname: string): TravelSection {
  const match = TRAVEL_SECTIONS.find(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  );

  return match?.section ?? "trips";
}

export function getTravelSectionPath(section: TravelSection): string {
  const item = TRAVEL_SECTIONS.find(
    (candidate) => candidate.section === section,
  );

  return item ? item.path : "/travel";
}
