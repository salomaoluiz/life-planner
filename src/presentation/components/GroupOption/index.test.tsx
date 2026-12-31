import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import GroupOption from "./index";

function setup(selected: boolean, onPress = jest.fn()) {
  render(
    <GroupOption
      color="#B45309"
      count="2 templates"
      label="Pet"
      onPress={onPress}
      selected={selected}
      testID="group"
    />,
  );

  return onPress;
}

it("SHOULD draw an h48 row of radius 12 AND expose its pressed state", () => {
  setup(true);

  const root = screen.getByTestId("group");

  expect(StyleSheet.flatten(root.props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 12,
      height: 48,
      paddingHorizontal: 14,
    }),
  );
  expect(root.props.accessibilityState.selected).toBe(true);
  expect(root.props.nativeID).toBe("group");
  expect(screen.getByTestId("group-count")).toHaveTextContent("2 templates");
});

it("SHOULD call onPress", () => {
  const onPress = setup(false);

  fireEvent.press(screen.getByTestId("group"));

  expect(onPress).toHaveBeenCalled();
});
