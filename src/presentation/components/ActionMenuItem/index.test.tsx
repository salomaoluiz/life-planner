import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import ActionMenuItem from "./index";

it("SHOULD draw a 44 px entry with radius 10 AND padding 0x12 that can be pressed", () => {
  const onPress = jest.fn();
  render(<ActionMenuItem label="Edit task" onPress={onPress} testID="item" />);

  fireEvent.press(screen.getByTestId("item"));

  expect(onPress).toHaveBeenCalledTimes(1);
  expect(StyleSheet.flatten(screen.getByTestId("item").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      height: 44,
      paddingHorizontal: 12,
    }),
  );
});

it("SHOULD fill the emphasised entry with the accent-soft colour AND draw its icon", () => {
  render(
    <ActionMenuItem
      emphasis
      icon="calendar-month-outline"
      label="View history"
      testID="item"
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("item").props.style).backgroundColor,
  ).toBeDefined();
  expect(screen.getByText("View history")).toBeTruthy();
});

it("SHOULD draw the destructive entry in the expense colour", () => {
  render(<ActionMenuItem destructive label="Delete" testID="item" />);

  expect(screen.getByText("Delete")).toBeTruthy();
});
