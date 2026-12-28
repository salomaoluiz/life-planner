import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import RoutineLinkLine from "./index";

it("SHOULD draw the 13/700 muted label AND the 13/800 accent link, both as text (spec 187)", () => {
  render(
    <RoutineLinkLine
      label="Routine"
      onPress={jest.fn()}
      testID="line"
      value="Pet care · Yearly vaccine"
    />,
  );

  expect(StyleSheet.flatten(screen.getByText("Routine").props.style)).toEqual(
    expect.objectContaining({ fontSize: 13, fontWeight: "700" }),
  );
  expect(
    StyleSheet.flatten(
      screen.getByText("Pet care · Yearly vaccine").props.style,
    ),
  ).toEqual(expect.objectContaining({ fontSize: 13, fontWeight: "800" }));
  expect(screen.getByTestId("line").props.accessibilityLabel).toBeUndefined();
});

it("SHOULD be a link that calls onPress", () => {
  const onPress = jest.fn();
  render(
    <RoutineLinkLine
      label="Routine"
      onPress={onPress}
      testID="line"
      value="Pet care"
    />,
  );

  fireEvent.press(screen.getByTestId("line"));

  expect(screen.getByTestId("line").props.accessibilityRole).toBe("link");
  expect(onPress).toHaveBeenCalledTimes(1);
});
