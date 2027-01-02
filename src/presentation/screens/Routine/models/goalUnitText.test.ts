import { capitalize, goalProgressText, goalUnitText } from "./goalUnitText";

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

it("SHOULD pick the singular only for 1 AND the plural otherwise", () => {
  expect(goalUnitText(t as never, { unit: "GLASSES" }, 1)).toBe(
    "routines.goal.unit.GLASSES_one",
  );
  expect(goalUnitText(t as never, { unit: "GLASSES" }, 8)).toBe(
    "routines.goal.unit.GLASSES_other",
  );
  expect(goalUnitText(t as never, { unit: "KM" }, 0.5)).toBe(
    "routines.goal.unit.KM_other",
  );
});

it("SHOULD use the typed label for a custom unit", () => {
  expect(
    goalUnitText(t as never, { unit: "CUSTOM", unitLabel: "laps" }, 3),
  ).toBe("laps");
});

it("SHOULD build the progress text with the locale's separator", () => {
  expect(
    goalProgressText(t as never, "pt-BR", {
      goal: 3,
      total: 2.5,
      unit: "KM",
    }),
  ).toContain('"total":"2,5"');
});

it("SHOULD capitalize the first letter", () => {
  expect(capitalize("copos")).toBe("Copos");
  expect(capitalize("")).toBe("");
});
