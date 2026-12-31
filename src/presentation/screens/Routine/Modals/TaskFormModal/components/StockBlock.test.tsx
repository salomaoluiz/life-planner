import { fireEvent, render, screen } from "@tests";

import StockBlock, { StockBlockProps } from "./StockBlock";

const dogFood = {
  description: "Dog food",
  id: "item-1",
  quantity: 1.2,
  unit: "kilogram" as const,
};
const row = {
  description: "Dog food",
  hint: { paused: false, stock: "1.2 kg", times: 6 },
  itemId: "item-1",
  quantityText: "200",
  unitLabel: "g",
};

function setup(overrides: Partial<StockBlockProps> = {}) {
  const props: StockBlockProps = {
    canAdd: true,
    compact: false,
    isEmpty: false,
    mode: "AUTO",
    onAdd: jest.fn(),
    onModeChange: jest.fn(),
    onQuantityChange: jest.fn(),
    onRemove: jest.fn(),
    owner: "Family One",
    pickable: [dogFood],
    rows: [row],
    ...overrides,
  };

  render(<StockBlock {...props} />);

  return props;
}

it("SHOULD show the title, the owner hint, a row per link AND the add button", () => {
  setup();

  expect(screen.getByText("routines.stock.block.title")).toBeOnTheScreen();
  expect(screen.getByText(/routines.stock.block.hint/)).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.stock.row.item-1"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.stock.hint.item-1"),
  ).toHaveTextContent(/routines.stock.link.hint/);
  expect(screen.getByTestId("routines.taskForm.stock.add")).toBeOnTheScreen();
});

it("SHOULD retype AND remove a link", () => {
  const props = setup();

  fireEvent.changeText(
    screen.getByTestId("routines.taskForm.stock.quantity.item-1"),
    "250",
  );
  fireEvent.press(screen.getByTestId("routines.taskForm.stock.remove.item-1"));

  expect(props.onQuantityChange).toHaveBeenCalledWith("item-1", "250");
  expect(props.onRemove).toHaveBeenCalledWith("item-1");
});

it("SHOULD show the paused text on an amber row", () => {
  setup({ rows: [{ ...row, hint: { ...row.hint, paused: true } }] });

  expect(
    screen.getByTestId("routines.taskForm.stock.hint.item-1"),
  ).toHaveTextContent("routines.stock.link.paused");
});

it("SHOULD hide the add button at five links AND show the empty line WHEN the owner has no items", () => {
  setup({ canAdd: false, isEmpty: true, rows: [] });

  expect(screen.queryByTestId("routines.taskForm.stock.add")).toBeNull();
  expect(screen.getByTestId("routines.taskForm.stock.empty")).toBeOnTheScreen();
});

it("SHOULD show the radio only with a link AND report the picked mode", () => {
  const view = render(<StockBlock {...baseProps({ rows: [] })} />);

  expect(screen.queryByTestId("routines.taskForm.stockModes")).toBeNull();
  view.unmount();

  const props = setup();

  expect(screen.getByTestId("routines.taskForm.stockModes")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId("routines.taskForm.stockMode.ASK"));

  expect(props.onModeChange).toHaveBeenCalledWith("ASK");
});

it("SHOULD open the picker, list the items that are not linked AND add the picked one", () => {
  const props = setup({ rows: [] });

  fireEvent.press(screen.getByTestId("routines.taskForm.stock.add"));
  fireEvent.press(
    screen.getByTestId("routines.taskForm.stock.pickerItem.item-1"),
  );

  expect(props.onAdd).toHaveBeenCalledWith(dogFood);
  expect(screen.queryByTestId("routines.taskForm.stock.picker")).toBeNull();
});

it("SHOULD close the picker WITHOUT adding WHEN it is cancelled", () => {
  const props = setup({ rows: [] });

  fireEvent.press(screen.getByTestId("routines.taskForm.stock.add"));
  fireEvent.press(screen.getByText("common.actions.cancel"));

  expect(props.onAdd).not.toHaveBeenCalled();
  expect(screen.queryByTestId("routines.taskForm.stock.picker")).toBeNull();
});

function baseProps(overrides: Partial<StockBlockProps>): StockBlockProps {
  return {
    canAdd: true,
    compact: false,
    isEmpty: false,
    mode: "AUTO",
    onAdd: jest.fn(),
    onModeChange: jest.fn(),
    onQuantityChange: jest.fn(),
    onRemove: jest.fn(),
    owner: "Family One",
    pickable: [],
    rows: [row],
    ...overrides,
  };
}
