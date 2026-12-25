import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import StockLinkRow from "./index";

const onQuantityChange = jest.fn();
const onRemove = jest.fn();
const props = {
  hint: "1.2 kg in stock · enough for ~6 times",
  hintTestID: "hint",
  name: "Dog food",
  onQuantityChange,
  onRemove,
  quantityLabel: "Quantity of Dog food",
  quantityTestID: "quantity",
  quantityText: "200",
  removeLabel: "Remove Dog food",
  removeTestID: "remove",
  testID: "row",
  unitLabel: "g",
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD draw the row with radius 14, padding 12x14, gap 8, an 80x40 box AND a 40 px remove button (spec 186)", () => {
  render(<StockLinkRow {...props} />);

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      borderWidth: 1,
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("quantity").props.style),
  ).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      height: 40,
      paddingHorizontal: 10,
      width: 80,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("remove").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 10, height: 40, width: 40 }),
  );
  expect(
    StyleSheet.flatten(
      screen.getByText("1.2 kg in stock · enough for ~6 times").props.style,
    ),
  ).toEqual(expect.objectContaining({ fontSize: 12, fontWeight: "700" }));
  expect(screen.getByTestId("quantity").props.nativeID).toBe("quantity");
  expect(screen.getByTestId("row").props.nativeID).toBe("row");
});

it("SHOULD draw the 70x44 box AND the 44 px remove button WHEN compact", () => {
  render(<StockLinkRow {...props} compact />);

  expect(
    StyleSheet.flatten(screen.getByTestId("quantity").props.style),
  ).toEqual(expect.objectContaining({ height: 44, width: 70 }));
  expect(StyleSheet.flatten(screen.getByTestId("remove").props.style)).toEqual(
    expect.objectContaining({ height: 44, width: 44 }),
  );
});

it("SHOULD draw the amber line, fill AND hint WHEN warn", () => {
  render(<StockLinkRow {...props} hint="Unit changed" warn />);

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFFAEB",
      borderColor: "#F79009",
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("hint").props.style)).toEqual(
    expect.objectContaining({ color: "#7A2E0E" }),
  );
});

it("SHOULD report the typed quantity AND the remove press", () => {
  render(<StockLinkRow {...props} />);

  fireEvent.changeText(screen.getByTestId("quantity"), "250");
  fireEvent.press(screen.getByTestId("remove"));

  expect(onQuantityChange).toHaveBeenCalledWith("250");
  expect(onRemove).toHaveBeenCalledTimes(1);
});
