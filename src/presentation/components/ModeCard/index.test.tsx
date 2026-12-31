import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import ModeCard from "./index";

const onPress = jest.fn();
const props = {
  hint: "Hint",
  label: "Label",
  onPress,
  selected: true,
  testID: "mode",
};

function style() {
  return StyleSheet.flatten(screen.getByTestId("mode").props.style);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD keep the numbers of spec 184 by default: radius 14, min height 56, a centered row", () => {
  render(<ModeCard {...props} />);

  expect(style()).toEqual(
    expect.objectContaining({
      alignItems: "center",
      borderRadius: 14,
      borderWidth: 2,
      minHeight: 56,
      paddingVertical: 10,
    }),
  );
});

it("SHOULD draw radius 12, padding 12x14 AND a top aligned row WHEN compact (spec 186)", () => {
  render(<ModeCard {...props} size="compact" />);

  expect(style()).toEqual(
    expect.objectContaining({
      alignItems: "flex-start",
      borderRadius: 12,
      minHeight: 0,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
});

it("SHOULD be a radio with its id AND call onPress", () => {
  render(<ModeCard {...props} size="compact" />);

  expect(screen.getByTestId("mode").props.nativeID).toBe("mode");
  expect(screen.getByTestId("mode").props.accessibilityRole).toBe("radio");
  fireEvent.press(screen.getByTestId("mode"));

  expect(onPress).toHaveBeenCalledTimes(1);
});
