import {
  getTravelSection,
  getTravelSectionPath,
  TRAVEL_SECTIONS,
} from "./travelSections";

it("SHOULD have My trips AND Compare trips, in that order", () => {
  expect(TRAVEL_SECTIONS.map((item) => [item.section, item.path])).toEqual([
    ["trips", "/travel"],
    ["compare", "/travel/compare"],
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

it("SHOULD give the path of a section", () => {
  expect(getTravelSectionPath("trips")).toBe("/travel");
  expect(getTravelSectionPath("compare")).toBe("/travel/compare");
  expect(getTravelSectionPath("nope" as never)).toBe("/travel");
});
