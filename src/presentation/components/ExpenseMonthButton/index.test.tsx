import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import ExpenseMonthButton from "./index";

it("SHOULD draw the 40 px button with padding 0x12, radius 10, a 1 px line AND a 13/700 label (spec 187)", () => {
  render(
    <ExpenseMonthButton label="December" onPress={jest.fn()} testID="month" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("month").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      borderWidth: 1,
      height: 40,
      paddingHorizontal: 12,
    }),
  );
  expect(StyleSheet.flatten(screen.getByText("December").props.style)).toEqual(
    expect.objectContaining({ fontSize: 13, fontWeight: "700" }),
  );
});

it("SHOULD call onPress WHEN pressed", () => {
  const onPress = jest.fn();
  render(
    <ExpenseMonthButton label="December" onPress={onPress} testID="month" />,
  );

  fireEvent.press(screen.getByTestId("month"));

  expect(onPress).toHaveBeenCalledTimes(1);
});
