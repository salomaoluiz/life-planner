import {
  getRoutineSection,
  getRoutineSectionPath,
  ROUTINE_SECTIONS,
} from "./routineSections";

it("SHOULD list Today, Week, Routines, Split, Summary, then Points (specs 174, 176, 178, 183 and 189)", () => {
  expect(
    ROUTINE_SECTIONS.map((item) => [item.section, item.path, item.testID]),
  ).toEqual([
    ["today", "/routines/today", "navigation-rail-routines-today"],
    ["week", "/routines/week", "navigation-rail-routines-week"],
    ["routines", "/routines", "navigation-rail-routines-routines"],
    [
      "maintenance",
      "/routines/maintenance",
      "navigation-rail-routines-maintenance",
    ],
    ["balance", "/routines/balance", "navigation-rail-routines-balance"],
    ["summary", "/routines/summary", "navigation-rail-routines-summary"],
    ["points", "/routines/points", "navigation-rail-routines-points"],
  ]);
});

it("SHOULD ask for a family only on Split and Points (specs 176 and 189)", () => {
  expect(
    ROUTINE_SECTIONS.filter((item) => item.requiresFamily).map(
      (item) => item.section,
    ),
  ).toEqual(["balance", "points"]);
});

it("SHOULD read Today at /routines/today", () => {
  expect(getRoutineSection("/routines/today")).toBe("today");
});

it("SHOULD read Split at /routines/balance, never as a routine id (spec 176)", () => {
  expect(getRoutineSection("/routines/balance")).toBe("balance");
  expect(getRoutineSectionPath("balance")).toBe("/routines/balance");
});

it("SHOULD read Summary at /routines/summary, shown to every user (spec 183)", () => {
  expect(getRoutineSection("/routines/summary")).toBe("summary");
  expect(getRoutineSectionPath("summary")).toBe("/routines/summary");
  expect(
    ROUTINE_SECTIONS.find((item) => item.section === "summary")?.requiresFamily,
  ).toBeUndefined();
});

it("SHOULD read Week at /routines/week, never as a routine id (spec 178)", () => {
  expect(getRoutineSection("/routines/week")).toBe("week");
  expect(getRoutineSectionPath("week")).toBe("/routines/week");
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

it("SHOULD keep Today highlighted at /routines/overdue, which is not a section (spec 179)", () => {
  expect(getRoutineSection("/routines/overdue")).toBe("today");
  expect(
    ROUTINE_SECTIONS.some((item) => item.path === "/routines/overdue"),
  ).toBe(false);
});

it("SHOULD keep the history of a task in the Routines section, never Today (spec 182)", () => {
  expect(getRoutineSection("/routines/tasks/task-1/history")).toBe("routines");
});

it("SHOULD read Points at /routines/points AND its statement, never as a routine id (spec 189)", () => {
  expect(getRoutineSection("/routines/points")).toBe("points");
  expect(getRoutineSection("/routines/points/ledger")).toBe("points");
  expect(getRoutineSectionPath("points")).toBe("/routines/points");
});
