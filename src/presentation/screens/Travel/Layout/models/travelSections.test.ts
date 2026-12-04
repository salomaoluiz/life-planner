import {
  getTravelSection,
  getTravelSectionPath,
  TRAVEL_SECTIONS,
} from "./travelSections";

it("SHOULD have My trips as the only section, at /travel", () => {
  expect(TRAVEL_SECTIONS.map((item) => [item.section, item.path])).toEqual([
    ["trips", "/travel"],
  ]);
});

it("SHOULD read every travel path as the My trips section, the detail included", () => {
  expect(getTravelSection("/travel")).toBe("trips");
  expect(getTravelSection("/travel/trip/abc")).toBe("trips");
});

it("SHOULD give the path of a section", () => {
  expect(getTravelSectionPath("trips")).toBe("/travel");
  expect(getTravelSectionPath("nope" as never)).toBe("/travel");
});
