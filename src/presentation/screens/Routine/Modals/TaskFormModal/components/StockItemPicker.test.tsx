import { fireEvent, render, screen } from "@tests";

import StockItemPicker from "./StockItemPicker";

const items = [
  {
    description: "Dog food",
    id: "item-1",
    quantity: 1.2,
    unit: "kilogram" as const,
  },
  { description: "Sponge", id: "item-2", quantity: 5, unit: "unit" as const },
];

it("SHOULD list the items with their quantity, filter by the search AND pick one", () => {
  const onPick = jest.fn();

  render(<StockItemPicker items={items} onClose={jest.fn()} onPick={onPick} />);

  expect(
    screen.getByTestId("routines.taskForm.stock.pickerItem.item-1"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.taskForm.stock.pickerItem.item-2"),
  ).toBeOnTheScreen();

  fireEvent.changeText(
    screen.getByTestId("routines.taskForm.stock.pickerSearch"),
    "spo",
  );

  expect(
    screen.queryByTestId("routines.taskForm.stock.pickerItem.item-1"),
  ).toBeNull();

  fireEvent.press(
    screen.getByTestId("routines.taskForm.stock.pickerItem.item-2"),
  );

  expect(onPick).toHaveBeenCalledWith(items[1]);
});

it("SHOULD say nothing was found WHEN the search matches no item", () => {
  render(
    <StockItemPicker items={items} onClose={jest.fn()} onPick={jest.fn()} />,
  );

  fireEvent.changeText(
    screen.getByTestId("routines.taskForm.stock.pickerSearch"),
    "zzz",
  );

  expect(screen.getByText("routines.stock.picker.empty")).toBeOnTheScreen();
});

it("SHOULD close with Cancel", () => {
  const onClose = jest.fn();

  render(
    <StockItemPicker items={items} onClose={onClose} onPick={jest.fn()} />,
  );
  fireEvent.press(screen.getByText("common.actions.cancel"));

  expect(onClose).toHaveBeenCalled();
});
