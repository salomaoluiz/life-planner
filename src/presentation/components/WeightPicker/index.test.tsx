import { StyleSheet } from "react-native";

import { fireEvent, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { nextWeight } from "./index";
import { setup } from "./mocks/index.mocks";

function tile(weight: number) {
  return screen.getByTestId(`weight.${weight}`);
}

it("SHOULD be a radiogroup of five radios with the checked one", () => {
  setup();

  expect(screen.getByTestId("weight").props.accessibilityRole).toBe(
    "radiogroup",
  );
  expect(screen.getByTestId("weight").props.accessibilityLabel).toBe(
    "Task weight",
  );

  [1, 2, 3, 4, 5].forEach((weight) => {
    expect(tile(weight).props.accessibilityRole).toBe("radio");
    expect(tile(weight).props.accessibilityState.checked).toBe(weight === 4);
  });
});

it("SHOULD name each radio with its number and label", () => {
  setup();

  expect(tile(5).props.accessibilityLabel).toBe("5 · Very heavy");
});

it("SHOULD call onChange with the pressed weight", () => {
  const { onChange } = setup();

  fireEvent.press(tile(2));

  expect(onChange).toHaveBeenCalledWith(2);
});

it("SHOULD NOT call onChange when disabled", () => {
  const { onChange } = setup({ disabled: true });

  fireEvent.press(tile(2));

  expect(onChange).not.toHaveBeenCalled();
});

it("SHOULD draw 64 px tiles with the label under the number", () => {
  setup({ layout: "tiles" });

  expect(StyleSheet.flatten(tile(1).props.style)).toMatchObject({
    borderRadius: 12,
    height: 64,
  });
  expect(screen.getByText("Very light")).toBeTruthy();
});

it("SHOULD draw 48 px tiles with the number only on the row layout", () => {
  setup({ layout: "row" });

  expect(StyleSheet.flatten(tile(1).props.style)).toMatchObject({
    borderRadius: 12,
    height: 48,
  });
  expect(screen.queryByText("Very light")).toBeNull();
});

it("SHOULD fill the selected tile with the accent", () => {
  setup();

  expect(StyleSheet.flatten(tile(4).props.style)).toMatchObject({
    backgroundColor: lightTheme.colors.accent,
  });
  expect(StyleSheet.flatten(tile(3).props.style)).toMatchObject({
    backgroundColor: lightTheme.colors.surface,
  });
});

describe("nextWeight", () => {
  it.each([
    [3, "ArrowRight", 4],
    [3, "ArrowDown", 4],
    [3, "ArrowLeft", 2],
    [3, "ArrowUp", 2],
    [5, "ArrowRight", 5],
    [1, "ArrowLeft", 1],
    [3, "Enter", 3],
  ])("SHOULD move %s with %s to %s", (value, key, expected) => {
    expect(nextWeight(value, key)).toBe(expected);
  });
});
