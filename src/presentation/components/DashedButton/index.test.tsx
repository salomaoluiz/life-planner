import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import DashedButton from "./index";

it("SHOULD draw a 44 px button with radius 12 AND a 1 px dashed line (spec 186)", () => {
  render(
    <DashedButton label="Add stock item" onPress={jest.fn()} testID="add" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("add").props.style)).toEqual(
    expect.objectContaining({
      borderColor: "#9AA3B5",
      borderRadius: 12,
      borderStyle: "dashed",
      borderWidth: 1,
      height: 44,
    }),
  );
  expect(screen.getByTestId("add").props.nativeID).toBe("add");
});

it("SHOULD call onPress", () => {
  const onPress = jest.fn();

  render(
    <DashedButton label="Add stock item" onPress={onPress} testID="add" />,
  );
  fireEvent.press(screen.getByTestId("add"));

  expect(onPress).toHaveBeenCalledTimes(1);
});
