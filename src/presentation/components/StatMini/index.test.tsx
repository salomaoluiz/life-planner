import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import StatMini from "./index";

it("SHOULD draw radius 10, padding 8x10, a 11 label AND an 18 value with the id on the value (spec 183)", () => {
  render(<StatMini label="Done" testID="done" value="30" />);

  expect(
    StyleSheet.flatten(screen.getByTestId("done-tile").props.style),
  ).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("done").props.style)).toEqual(
    expect.objectContaining({ fontSize: 18 }),
  );
  expect(screen.getByTestId("done").props.children).toBe("30");
  expect(
    StyleSheet.flatten(screen.getByTestId("done-label").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 11 }));
});

it("SHOULD paint the value in the danger colour WHEN the tone is expense", () => {
  render(<StatMini label="Missed" testID="missed" tone="expense" value="5" />);

  expect(StyleSheet.flatten(screen.getByTestId("missed").props.style)).toEqual(
    expect.objectContaining({ color: lightTheme.colors.expense }),
  );
});
