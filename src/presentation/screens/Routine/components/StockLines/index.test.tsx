import { render, screen } from "@tests";

import { RoutineStockLinkLite } from "@domain/entities/routine/RoutineStockEntities";
import routineTestIds from "@screens/Routine/testIds";

import StockLines from "./index";

const ids = routineTestIds.today;

function chip(quantity: string, item = "Dog food") {
  return `routines.stock.chip {"item":"${item}","quantity":"${quantity}"}`;
}

function link(overrides: Partial<RoutineStockLinkLite> = {}) {
  return {
    description: "Dog food",
    itemId: "i-1",
    quantity: 0.2,
    state: "OK" as const,
    stockQuantity: 1.2,
    timesLeft: 6,
    unit: "kilogram" as const,
    ...overrides,
  };
}

function setup(props: Partial<React.ComponentProps<typeof StockLines>> = {}) {
  render(<StockLines items={[link()]} taskId="t-1" testIDs={ids} {...props} />);
}

it("SHOULD draw the chip with the quantity in g AND no badge for a healthy item (FR 17)", () => {
  setup();

  expect(
    screen.getByTestId("routines.today.stockChip.t-1.i-1"),
  ).toBeOnTheScreen();
  expect(screen.getByText(chip("200 g"))).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.today.stockBadge.t-1.i-1")).toBeNull();
});

it("SHOULD convert kg, mL AND un in the chip", () => {
  setup({
    items: [
      link({ itemId: "a", quantity: 1.5 }),
      link({ itemId: "b", quantity: 0.05, unit: "liter" }),
      link({ itemId: "c", quantity: 2, unit: "unit" }),
    ],
  });

  expect(screen.getByText(chip("1.5 kg"))).toBeOnTheScreen();
  expect(screen.getByText(chip("50 mL"))).toBeOnTheScreen();
  expect(screen.getByText(chip("2 un"))).toBeOnTheScreen();
});

it.each([
  ["LOW", "routines.stock.badge.low"],
  ["OUT", "routines.stock.badge.out"],
  ["PAUSED", "routines.stock.badge.review"],
] as const)("SHOULD show the %s badge as %s", (state, label) => {
  setup({ items: [link({ state })] });

  expect(screen.getByText(label)).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.today.stockBadge.t-1.i-1").props.nativeID,
  ).toBe("routines.today.stockBadge.t-1.i-1");
});

it("SHOULD show the left text AND the mode label only WHEN asked (the wide rows)", () => {
  setup({ left: true, mode: "ASK" });

  expect(
    screen.getByText('routines.stock.rowLeft {"stock":"1.2 kg","times":6}'),
  ).toBeOnTheScreen();
  expect(screen.getByTestId("routines.today.stockMode.t-1")).toHaveTextContent(
    "routines.stock.modeLabel.ASK",
  );
});

it("SHOULD say the list for an item that is out AND nothing for a paused one", () => {
  setup({
    items: [
      link({ itemId: "a", state: "OUT", stockQuantity: 0 }),
      link({ itemId: "b", state: "PAUSED" }),
    ],
    left: true,
  });

  expect(
    screen.getByText('routines.stock.ask.inStockList {"stock":"0 g"}'),
  ).toBeOnTheScreen();
  expect(screen.queryByText(/rowLeft/)).toBeNull();
});

it("SHOULD draw only the chip AND the badge on the phone row", () => {
  setup({ compact: true, items: [link({ state: "LOW" })] });

  expect(screen.getByText(chip("200 g"))).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.today.stockMode.t-1")).toBeNull();
  expect(screen.queryByText(/rowLeft/)).toBeNull();
});

it("SHOULD say when the item runs out by the routines WHEN the task view has the date", () => {
  setup({
    forecast: true,
    items: [{ ...link(), forecastEmptyDate: "2026-12-27" }],
    today: "2026-12-24",
  });

  expect(
    screen.getByText(
      'routines.stock.forecast.runsOut {"date":"Dec 27","days":3,"item":"Dog food"}',
    ),
  ).toBeOnTheScreen();
});

it("SHOULD draw nothing for a task without links", () => {
  setup({ items: [], mode: "AUTO" });

  expect(screen.queryByTestId("routines.today.stockMode.t-1")).toBeNull();
});
