import { fireEvent, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { lightTheme } from "@presentation/theme/provider";

import { defaultProps, setup } from "./mocks/index.mocks";

it("SHOULD render one swatch per option plus Custom", () => {
  setup();

  expect(screen.getAllByTestId(/^swatches-swatch-/)).toHaveLength(
    defaultProps.options.length,
  );
  expect(screen.getByTestId("swatches-custom")).toBeTruthy();
});

it("SHOULD mark the matching swatch selected ignoring case", () => {
  setup({ value: "#f59e0b" });

  expect(
    screen.getByTestId("swatches-swatch-#F59E0B").props.accessibilityState
      .selected,
  ).toBe(true);
  expect(
    screen.getByTestId("swatches-custom").props.accessibilityState.selected,
  ).toBe(false);
});

it("SHOULD select Custom WHEN the value is not in the palette", () => {
  setup({ value: "#123456" });

  expect(
    screen.getByTestId("swatches-custom").props.accessibilityState.selected,
  ).toBe(true);
});

it("SHOULD call onChange with the swatch value and onCustomPress for Custom", () => {
  const onChange = jest.fn();
  const onCustomPress = jest.fn();
  setup({ onChange, onCustomPress });

  fireEvent.press(screen.getByTestId("swatches-swatch-#EF4444"));
  fireEvent.press(screen.getByTestId("swatches-custom"));

  expect(onChange).toHaveBeenCalledWith("#EF4444");
  expect(onCustomPress).toHaveBeenCalledTimes(1);
});

it("SHOULD label each swatch with its color name", () => {
  setup();

  expect(
    screen.getByTestId("swatches-swatch-#F59E0B").props.accessibilityLabel,
  ).toBe("Amber");
});

it("SHOULD NOT render the Custom swatch WHEN onCustomPress is not given", () => {
  setup({ customLabel: undefined, onCustomPress: undefined });

  expect(screen.queryByTestId("swatches-custom")).toBeNull();
  expect(screen.getAllByTestId(/^swatches-swatch-/)).toHaveLength(
    defaultProps.options.length,
  );
});

it("SHOULD draw the ring variant: 36 px circles with a 3 px ring AND no check (spec 184)", () => {
  setup({ value: "#EF4444", variant: "ring" });

  const selected = screen.getByTestId("swatches-swatch-#EF4444");
  const other = screen.getByTestId("swatches-swatch-#F59E0B");

  expect(StyleSheet.flatten(selected.props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: "#EF4444",
      borderColor: lightTheme.colors.textPrimary,
      borderWidth: 3,
      height: 36,
      width: 36,
    }),
  );
  expect(StyleSheet.flatten(other.props.style)).toEqual(
    expect.objectContaining({ borderColor: lightTheme.colors.surface }),
  );
});

it("SHOULD draw the room variant: 32 px circles, the chosen one with a surface ring AND an accent ring, and the ids from swatchTestID (spec 185)", () => {
  setup({
    swatchTestID: (value) => `rooms.color.${value}`,
    value: "#EF4444",
    variant: "room",
  });

  const selected = screen.getByTestId("rooms.color.#EF4444");

  expect(StyleSheet.flatten(selected.props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: "#EF4444",
      height: 32,
      width: 32,
    }),
  );
  expect(screen.getByTestId("rooms.color.#EF4444-ring")).toBeTruthy();
  expect(screen.queryByTestId("rooms.color.#F59E0B-ring")).toBeNull();
  expect(screen.queryByTestId("swatches-swatch-#EF4444")).toBeNull();
});
