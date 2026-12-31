import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import StockChip from "./index";

function style() {
  return StyleSheet.flatten(screen.getByTestId("chip").props.style);
}

it("SHOULD draw the 26 px chip with radius 13, padding 10 AND the purple pair (spec 186)", () => {
  render(<StockChip label="200 g of Dog food" testID="chip" />);

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#F1EAFE",
      borderRadius: 13,
      gap: 6,
      height: 26,
      paddingHorizontal: 10,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByText("200 g of Dog food").props.style),
  ).toEqual(
    expect.objectContaining({
      color: "#4C1D95",
      fontSize: 12,
      fontWeight: "800",
    }),
  );
});

it("SHOULD draw the 24 px chip WHEN compact", () => {
  render(<StockChip label="1 un of Sponge" size="compact" testID="chip" />);

  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: 12,
      height: 24,
      paddingHorizontal: 9,
    }),
  );
});

it("SHOULD speak its text AND set nativeID to its id", () => {
  render(<StockChip label="200 g of Dog food" testID="chip" />);

  const chip = screen.getByTestId("chip");

  expect(chip.props.accessibilityLabel).toBe("200 g of Dog food");
  expect(chip.props.nativeID).toBe("chip");
});
