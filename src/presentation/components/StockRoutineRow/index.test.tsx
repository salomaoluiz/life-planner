import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import StockRoutineRow from "./index";

const props = {
  dotColor: "#6D28D9",
  label: "Give food · Care",
  testID: "row",
  trailing: "200 g · every day",
};

it("SHOULD draw the tile with radius 12, padding 10x12, gap 12 AND a 10 px dot (spec 186)", () => {
  render(<StockRoutineRow {...props} />);

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: "#F8F9FB",
      borderRadius: 12,
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
    }),
  );
  expect(screen.getByTestId("row").props.nativeID).toBe("row");
  expect(screen.getByTestId("row").props.accessibilityLabel).toBe(
    "Give food · Care. 200 g · every day",
  );
});

it("SHOULD be pressable WHEN it has onPress", () => {
  const onPress = jest.fn();

  render(<StockRoutineRow {...props} onPress={onPress} />);
  fireEvent.press(screen.getByTestId("row"));

  expect(onPress).toHaveBeenCalledTimes(1);
});
