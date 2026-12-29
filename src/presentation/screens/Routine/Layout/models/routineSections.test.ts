import {
  getRoutineSection,
  getRoutineSectionPath,
  ROUTINE_SECTIONS,
} from "./routineSections";

it("SHOULD have one section, Routines, at /routines", () => {
  expect(
    ROUTINE_SECTIONS.map((item) => [item.section, item.path, item.testID]),
  ).toEqual([["routines", "/routines", "navigation-rail-routines-routines"]]);
});

it("SHOULD read the list AND the detail of a routine as the Routines section", () => {
  expect(getRoutineSection("/routines")).toBe("routines");
  expect(getRoutineSection("/routines/detail/abc")).toBe("routines");
  expect(getRoutineSection("/elsewhere")).toBe("routines");
});

it("SHOULD give the path of a section", () => {
  expect(getRoutineSectionPath("routines")).toBe("/routines");
});

it("SHOULD fall back to the first path WHEN the section is unknown", () => {
  expect(getRoutineSectionPath("other" as never)).toBe("/routines");
});
