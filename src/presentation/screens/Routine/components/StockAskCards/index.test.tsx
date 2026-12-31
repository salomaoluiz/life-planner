import { fireEvent, render, screen } from "@tests";

import StockAskCards from "./index";

const cards = [
  {
    badgeKey: "ok" as const,
    itemId: "i-1",
    line: { kind: "inStock" as const, stock: "1.2 kg", times: 6 },
    name: "Dog food",
    skipped: false,
    state: "OK" as const,
    text: "200",
    unitLabel: "g",
  },
  {
    badgeKey: "low" as const,
    itemId: "i-2",
    line: { kind: "list" as const, stock: "0.1 kg" },
    name: "Soap",
    skipped: true,
    state: "LOW" as const,
    text: "1",
    unitLabel: "un",
  },
  {
    badgeKey: "review" as const,
    itemId: "i-3",
    line: { kind: "paused" as const },
    name: "Milk",
    skipped: false,
    state: "PAUSED" as const,
    text: "1",
    unitLabel: "L",
  },
];

function setup(compact: boolean) {
  const props = {
    cards: cards as never,
    compact,
    onQuantityChange: jest.fn(),
    onToggleSkip: jest.fn(),
  };

  render(<StockAskCards {...props} />);

  return props;
}

it("SHOULD show a card per item with the long toggle labels AND report the edits", () => {
  const props = setup(false);

  expect(screen.getByText("routines.stock.ask.take")).toBeOnTheScreen();
  expect(screen.getAllByText("routines.stock.ask.skip").length).toBeGreaterThan(
    0,
  );
  expect(screen.getByText(/routines.stock.ask.inStockTimes/)).toBeOnTheScreen();
  expect(screen.getByText(/routines.stock.ask.inStockList/)).toBeOnTheScreen();
  expect(screen.getByText("routines.stock.link.paused")).toBeOnTheScreen();

  fireEvent.changeText(
    screen.getByTestId("routines.markSheet.stock.i-1.quantity"),
    "150",
  );
  fireEvent.press(screen.getByTestId("routines.markSheet.stock.i-2.skip"));

  expect(props.onQuantityChange).toHaveBeenCalledWith("i-1", "150");
  expect(props.onToggleSkip).toHaveBeenCalledWith("i-2");
});

it("SHOULD use the short toggle labels on the phone", () => {
  setup(true);

  expect(screen.getByText("routines.stock.ask.takeShort")).toBeOnTheScreen();
  expect(
    screen.getAllByText("routines.stock.ask.skipShort").length,
  ).toBeGreaterThan(0);
});
