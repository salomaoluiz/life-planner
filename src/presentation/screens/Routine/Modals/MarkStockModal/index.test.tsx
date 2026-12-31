import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import MarkStockModal from "./";
import { MarkStockVM, useMarkStockViewModel } from "./hooks";

jest.mock("./hooks");

function card(overrides: Record<string, unknown> = {}) {
  return {
    badgeKey: "out",
    itemId: "item-1",
    line: { kind: "list", stock: "0 mL" },
    name: "Disinfectant",
    skipped: false,
    state: "OUT",
    text: "50",
    unitLabel: "mL",
    ...overrides,
  };
}

function setup(overrides: Partial<MarkStockVM> = {}) {
  const vm = {
    cards: [
      card(),
      card({
        badgeKey: "ok",
        itemId: "item-2",
        line: { kind: "inStock", stock: "5 un", times: 5 },
        name: "Sponge",
        state: "OK",
        text: "1",
        unitLabel: "un",
      }),
    ],
    errorKey: undefined,
    isLoading: false,
    isSaving: false,
    onCancel: jest.fn(),
    onQuantityChange: jest.fn(),
    onSubmit: jest.fn(),
    onToggleSkip: jest.fn(),
    title: "Mark done: Clean the bathroom",
    ...overrides,
  } as unknown as MarkStockVM;

  jest.mocked(useMarkStockViewModel).mockReturnValue(vm);
  render(<MarkStockModal />);

  return vm;
}

function wide() {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("expanded");
}

afterEach(() => {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("compact");
});

describe("wide dialog", () => {
  beforeEach(wide);

  it("SHOULD show a skeleton instead of the cards WHILE the item states load", () => {
    setup({ isLoading: true });

    expect(
      screen.queryByTestId("routines.markSheet.stock.item-1.quantity"),
    ).toBeNull();
  });

  it("SHOULD title the dialog, show a card per item with its badge AND stock line, AND confirm or cancel", () => {
    const vm = setup();

    expect(screen.getByText("Mark done: Clean the bathroom")).toBeOnTheScreen();
    expect(screen.getByText("routines.stock.badge.out")).toBeOnTheScreen();
    expect(screen.getByText("routines.stock.badge.ok")).toBeOnTheScreen();
    expect(
      screen.getByText(/routines.stock.ask.inStockList/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/routines.stock.ask.inStockTimes/),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.markSheet.screen-close")).toBeNull();

    fireEvent.changeText(
      screen.getByTestId("routines.markSheet.stock.item-1.quantity"),
      "30",
    );
    fireEvent.press(screen.getByTestId("routines.markSheet.stock.item-2.skip"));
    fireEvent.press(screen.getByTestId("routines.markSheet.confirm"));
    fireEvent.press(screen.getByTestId("routines.markSheet.cancel"));

    expect(vm.onQuantityChange).toHaveBeenCalledWith("item-1", "30");
    expect(vm.onToggleSkip).toHaveBeenCalledWith("item-2");
    expect(vm.onSubmit).toHaveBeenCalled();
    expect(vm.onCancel).toHaveBeenCalled();
  });

  it("SHOULD label the toggle AND dim the card WHEN the item is skipped", () => {
    setup({
      cards: [card({ skipped: true })] as never,
    });

    expect(screen.getByText("routines.stock.ask.take")).toBeOnTheScreen();
    expect(
      StyleSheet.flatten(
        screen.getByTestId("routines.markSheet.screen.card.item-1").props.style,
      ),
    ).toEqual(expect.objectContaining({ opacity: 0.55 }));
  });

  it("SHOULD show the error of the quantity", () => {
    setup({ errorKey: "routines.errors.STOCK_QUANTITY_INVALID" });

    expect(screen.getByTestId("routines.markSheet.error")).toBeOnTheScreen();
  });
});

describe("phone sheet", () => {
  it("SHOULD use the short toggle labels AND stack the buttons", () => {
    setup();

    expect(screen.getAllByText("routines.stock.ask.skipShort")).toHaveLength(2);
    expect(screen.getByTestId("routines.markSheet.confirm")).toBeOnTheScreen();
  });
});
