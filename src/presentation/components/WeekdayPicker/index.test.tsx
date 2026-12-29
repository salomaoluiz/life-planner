import { StyleSheet } from "react-native";

import { fireEvent, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { defaultProps, setup } from "./mocks/index.mocks";

it("SHOULD render one 40 px round toggle per option, named by the full day", () => {
  setup();

  expect(screen.getAllByTestId(/^days-\d$/)).toHaveLength(3);
  expect(screen.getByTestId("days-2").props.accessibilityLabel).toBe("Tuesday");
  expect(StyleSheet.flatten(screen.getByTestId("days-2").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: lightTheme.sizes.borderRadius.full,
      height: 40,
      width: 40,
    }),
  );
});

it("SHOULD fill the selected days with the accent color", () => {
  setup();

  expect(
    StyleSheet.flatten(screen.getByTestId("days-1").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.accent);
  expect(
    StyleSheet.flatten(screen.getByTestId("days-2").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.surface);
  expect(screen.getByTestId("days-3").props.accessibilityState.selected).toBe(
    true,
  );
});

it("SHOULD add a day in order AND remove a selected one WHEN pressed", () => {
  setup();

  fireEvent.press(screen.getByTestId("days-2"));
  expect(defaultProps.onChange).toHaveBeenLastCalledWith([1, 2, 3]);

  fireEvent.press(screen.getByTestId("days-1"));
  expect(defaultProps.onChange).toHaveBeenLastCalledWith([3]);
});

it("SHOULD not toggle WHEN disabled AND use an own test id WHEN given", () => {
  setup({
    disabled: true,
    options: [
      { accessibilityLabel: "Monday", label: "M", testID: "mon", value: 1 },
    ],
  });

  fireEvent.press(screen.getByTestId("mon"));

  expect(defaultProps.onChange).not.toHaveBeenCalled();
});
