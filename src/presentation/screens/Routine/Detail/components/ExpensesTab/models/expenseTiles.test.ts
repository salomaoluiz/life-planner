import { summaryFixture } from "./expenses.fixture";
import { expenseTiles, monthLabel } from "./expenseTiles";

function t(key: string, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}

it("SHOULD write the long month of a language with a capital", () => {
  expect(monthLabel("2026-12", "en-US")).toBe("December");
  expect(monthLabel("2026-12", "pt-BR")).toBe("Dezembro");
});

it("SHOULD build the four tiles of the current month with the planned one second", () => {
  const { tiles } = expenseTiles(
    summaryFixture(),
    "2026-12",
    "2026-12",
    "en-US",
    t as never,
  );

  expect(tiles.map((tile) => tile.id)).toEqual([
    "month",
    "planned",
    "last12",
    "stock",
  ]);
  expect(tiles[0]).toEqual({
    id: "month",
    label: 'routines.expenses.tiles.month {"month":"December"}',
    sub: 'routines.expenses.tiles.monthSub_other {"count":5}',
    testID: "routines.expenses.total.month",
    value: "R$604.32",
    variant: "default",
  });
  expect(tiles[1].variant).toBe("planned");
  expect(tiles[1].value).toBe("R$89.90");
  expect(tiles[1].sub).toBe(
    'routines.expenses.tiles.plannedSub_one {"count":1}',
  );
  expect(tiles[2].sub).toBe(
    'routines.expenses.tiles.last12Sub {"value":"R$359.87"}',
  );
  expect(tiles[3]).toEqual(
    expect.objectContaining({
      label: "routines.expenses.tiles.stock · dec",
      sub: 'routines.expenses.tiles.stockNote · routines.expenses.tiles.stockNoValue_one {"count":1}',
      value: "R$62.40",
      variant: "stock",
    }),
  );
});

it("SHOULD hide the planned tile on a past month AND when nothing is planned", () => {
  expect(
    expenseTiles(
      summaryFixture(),
      "2026-11",
      "2026-12",
      "en-US",
      t as never,
    ).tiles.map((tile) => tile.id),
  ).toEqual(["month", "last12", "stock"]);

  const nothing = summaryFixture();
  nothing.month = { ...nothing.month, planned: undefined };

  expect(
    expenseTiles(nothing, "2026-12", "2026-12", "en-US", t as never).tiles,
  ).toHaveLength(3);
});

it("SHOULD say approx. WHEN converted AND count the expenses left out for a missing rate", () => {
  const summary = summaryFixture();
  summary.month = { ...summary.month, approx: true, missingRate: 2 };
  summary.last12 = { ...summary.last12, approx: true, missingRate: 1 };
  summary.stock = { ...summary.stock, approx: true, noValueCount: 0 };

  const result = expenseTiles(
    summary,
    "2026-12",
    "2026-12",
    "en-US",
    t as never,
  );

  expect(result.tiles[0].sub).toContain("routines.expenses.tiles.approx");
  expect(result.tiles[2].sub).toContain("routines.expenses.tiles.approx");
  expect(result.tiles[3].sub).toBe(
    "routines.expenses.tiles.stockNote · routines.expenses.tiles.approx",
  );
  expect(result.missingText).toBe(
    'routines.expenses.tiles.missing_other {"count":3}',
  );
});
