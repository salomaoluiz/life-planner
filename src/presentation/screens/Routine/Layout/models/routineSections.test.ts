import {
  getRoutineSection,
  getRoutineSectionPath,
  ROUTINE_SECTIONS,
} from "./routineSections";

it("SHOULD list Today first, then Routines (spec 174)", () => {
  expect(
    ROUTINE_SECTIONS.map((item) => [item.section, item.path, item.testID]),
  ).toEqual([
    ["today", "/routines/today", "navigation-rail-routines-today"],
    ["routines", "/routines", "navigation-rail-routines-routines"],
  ]);
});

it("SHOULD read Today at /routines/today", () => {
  expect(getRoutineSection("/routines/today")).toBe("today");
});

it("SHOULD read the list AND the detail of a routine as the Routines section", () => {
  expect(getRoutineSection("/routines")).toBe("routines");
  expect(getRoutineSection("/routines/detail/abc")).toBe("routines");
  expect(getRoutineSection("/elsewhere")).toBe("routines");
});

it("SHOULD give the path of a section", () => {
  expect(getRoutineSectionPath("routines")).toBe("/routines");
  expect(getRoutineSectionPath("today")).toBe("/routines/today");
});

it("SHOULD fall back to the first path WHEN the section is unknown", () => {
  expect(getRoutineSectionPath("other" as never)).toBe("/routines");
});
