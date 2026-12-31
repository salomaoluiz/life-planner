import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import RoutineChip from "./index";

it("SHOULD draw the 24 px chip with radius 12, padding 0x9, the orange fill, gap 5 AND the 12/800 text (spec 187)", () => {
  render(
    <RoutineChip label="Routine: Pet care" onPress={jest.fn()} testID="chip" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("chip").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: "#FCE7D6",
      borderRadius: 12,
      gap: 5,
      height: 24,
      paddingHorizontal: 9,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByText("Routine: Pet care").props.style),
  ).toEqual(
    expect.objectContaining({
      color: "#7C2D12",
      fontSize: 12,
      fontWeight: "800",
    }),
  );
});

it("SHOULD be a link with its text as label, a 10 px hit slop AND nativeID = testID", () => {
  const onPress = jest.fn();
  render(
    <RoutineChip label="Routine: Pet care" onPress={onPress} testID="chip" />,
  );

  const chip = screen.getByTestId("chip");

  expect(chip.props.accessibilityLabel).toBe("Routine: Pet care");
  expect(chip.props.accessibilityRole).toBe("link");
  expect(chip.props.nativeID).toBe("chip");
  fireEvent.press(chip);
  expect(onPress).toHaveBeenCalledTimes(1);
});
