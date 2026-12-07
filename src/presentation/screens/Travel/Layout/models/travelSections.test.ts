import {
  getTravelSection,
  getTravelSectionPath,
  TRAVEL_SECTIONS,
} from "./travelSections";

it("SHOULD have My trips, Compare trips, Places visited AND Place categories, in that order", () => {
  expect(TRAVEL_SECTIONS.map((item) => [item.section, item.path])).toEqual([
    ["trips", "/travel"],
    ["compare", "/travel/compare"],
    ["visitedPlaces", "/travel/visited-places"],
    ["placeCategories", "/travel/place-categories"],
  ]);
});

it("SHOULD read the trip detail AND its report as the My trips section", () => {
  expect(getTravelSection("/travel")).toBe("trips");
  expect(getTravelSection("/travel/trip/abc")).toBe("trips");
  expect(getTravelSection("/travel/trip/abc/report")).toBe("trips");
});

it("SHOULD read /travel/compare as its own section (the most specific path wins)", () => {
  expect(getTravelSection("/travel/compare")).toBe("compare");
});

it("SHOULD read the places of a trip as My trips AND the other place screens as their own sections", () => {
  expect(getTravelSection("/travel/trip/abc/places")).toBe("trips");
  expect(getTravelSection("/travel/visited-places")).toBe("visitedPlaces");
  expect(getTravelSection("/travel/place-categories")).toBe("placeCategories");
});

it("SHOULD give the path of a section", () => {
  expect(getTravelSectionPath("trips")).toBe("/travel");
  expect(getTravelSectionPath("compare")).toBe("/travel/compare");
  expect(getTravelSectionPath("visitedPlaces")).toBe("/travel/visited-places");
  expect(getTravelSectionPath("nope" as never)).toBe("/travel");
});
