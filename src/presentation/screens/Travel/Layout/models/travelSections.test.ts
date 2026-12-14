import {
  getTravelSection,
  getTravelSectionPath,
  TRAVEL_SECTIONS,
} from "./travelSections";

it("SHOULD have My trips, Compare trips, Places visited, Place categories, Checklist templates AND Packing templates, in that order", () => {
  expect(TRAVEL_SECTIONS.map((item) => [item.section, item.path])).toEqual([
    ["trips", "/travel"],
    ["compare", "/travel/compare"],
    ["visitedPlaces", "/travel/visited-places"],
    ["placeCategories", "/travel/place-categories"],
    ["checklistTemplates", "/travel/checklist-templates"],
    ["packingTemplates", "/travel/packing-templates"],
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

it("SHOULD read the checklist of a trip as My trips AND the templates as their own section", () => {
  expect(getTravelSection("/travel/trip/abc/checklist")).toBe("trips");
  expect(getTravelSection("/travel/checklist-templates")).toBe(
    "checklistTemplates",
  );
});

it("SHOULD give the path of a section", () => {
  expect(getTravelSectionPath("trips")).toBe("/travel");
  expect(getTravelSectionPath("compare")).toBe("/travel/compare");
  expect(getTravelSectionPath("visitedPlaces")).toBe("/travel/visited-places");
  expect(getTravelSectionPath("nope" as never)).toBe("/travel");
});

it("SHOULD read the packing list of a trip as My trips AND the packing templates as their own section", () => {
  expect(getTravelSection("/travel/trip/abc/packing")).toBe("trips");
  expect(getTravelSection("/travel/packing-templates")).toBe(
    "packingTemplates",
  );
});
