import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import StockAskCard from "./index";

const onQuantityChange = jest.fn();
const onToggleSkip = jest.fn();
const props = {
  badgeLabel: "In stock",
  badgeState: "OK" as const,
  badgeTestID: "badge",
  name: "Sponge",
  onQuantityChange,
  onToggleSkip,
  quantityLabel: "Quantity",
  quantityTestID: "quantity",
  quantityText: "1",
  skipped: false,
  stockLine: "5 un · enough for ~5 times",
  testID: "card",
  toggleLabel: "Don't take out this time",
  toggleTestID: "toggle",
  unitLabel: "un",
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD draw the card with radius 14, padding 16, a 44 px box AND a 38 px toggle of radius 10 (spec 186)", () => {
  render(<StockAskCard {...props} />);

  expect(StyleSheet.flatten(screen.getByTestId("card").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      gap: 10,
      opacity: 1,
      padding: 16,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("quantity").props.style),
  ).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      height: 44,
      paddingHorizontal: 12,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("toggle").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 10, height: 38 }),
  );
  expect(screen.getByTestId("badge")).toBeTruthy();
  expect(screen.getByTestId("card").props.nativeID).toBe("card");
  expect(screen.getByTestId("toggle").props.nativeID).toBe("toggle");
});

it("SHOULD dim the card to 0.55 AND fill the toggle WHEN skipped", () => {
  render(<StockAskCard {...props} skipped />);

  expect(StyleSheet.flatten(screen.getByTestId("card").props.style)).toEqual(
    expect.objectContaining({ opacity: 0.55 }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("toggle").props.style)).toEqual(
    expect.objectContaining({ backgroundColor: "#EEF0F3" }),
  );
  expect(screen.getByTestId("toggle").props.accessibilityState).toEqual(
    expect.objectContaining({ selected: true }),
  );
});

it("SHOULD draw padding 12, a 90x44 box AND a 44 px toggle WHEN compact", () => {
  render(<StockAskCard {...props} compact />);

  expect(StyleSheet.flatten(screen.getByTestId("card").props.style)).toEqual(
    expect.objectContaining({ gap: 8, padding: 12 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("quantity").props.style),
  ).toEqual(expect.objectContaining({ height: 44, width: 90 }));
  expect(StyleSheet.flatten(screen.getByTestId("toggle").props.style)).toEqual(
    expect.objectContaining({ height: 44, paddingHorizontal: 12 }),
  );
});

it("SHOULD report the typed quantity AND the toggle press", () => {
  render(<StockAskCard {...props} />);

  fireEvent.changeText(screen.getByTestId("quantity"), "2");
  fireEvent.press(screen.getByTestId("toggle"));

  expect(onQuantityChange).toHaveBeenCalledWith("2");
  expect(onToggleSkip).toHaveBeenCalledTimes(1);
});
