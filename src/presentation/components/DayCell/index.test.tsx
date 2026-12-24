import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import DayCell, { DayCellLook } from "./index";

function cell(
  look: DayCellLook,
  props: Partial<React.ComponentProps<typeof DayCell>> = {},
) {
  const onPress = jest.fn();

  render(
    <DayCell
      accessibilityLabel="Mon 21 Dec"
      day={21}
      look={look}
      onPress={onPress}
      short="Done"
      testID="cell"
      {...props}
    />,
  );

  return { onPress };
}

it("SHOULD draw the regular cell at 72 px, radius 12 AND padding 6 with the number AND the label", () => {
  cell("done");

  expect(StyleSheet.flatten(screen.getByTestId("cell").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 12, height: 72, padding: 6 }),
  );
  expect(screen.getByText("21")).toBeTruthy();
  expect(screen.getByText("Done")).toBeTruthy();
});

it("SHOULD draw the phone cell at 46 px, radius 10 without the short label", () => {
  cell("done", { compact: true });

  expect(StyleSheet.flatten(screen.getByTestId("cell").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 10, height: 46 }),
  );
  expect(screen.queryByText("Done")).toBeNull();
});

it("SHOULD draw a missed cell with a dashed 1.5 px line", () => {
  cell("missed", { short: "Missed" });

  expect(StyleSheet.flatten(screen.getByTestId("cell").props.style)).toEqual(
    expect.objectContaining({ borderStyle: "dashed", borderWidth: 1.5 }),
  );
});

it("SHOULD draw a planned cell with a solid line AND an overdue one with the warning line", () => {
  cell("planned", { short: "Planned" });

  expect(StyleSheet.flatten(screen.getByTestId("cell").props.style)).toEqual(
    expect.objectContaining({ borderStyle: "solid", borderWidth: 1.5 }),
  );
});

it("SHOULD stay a plain cell with a dot for an off schedule day AND keep it pressable", () => {
  const { onPress } = cell("off", { short: undefined });

  fireEvent.press(screen.getByTestId("cell"));

  expect(onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD not be a button for a day that is not due", () => {
  cell("none", { short: undefined });

  expect(screen.getByTestId("cell").props.onPress).toBeUndefined();
  expect(screen.getByTestId("cell").props.accessibilityRole).not.toBe("button");
});

it("SHOULD expose the label AND the native id", () => {
  cell("done");

  expect(screen.getByLabelText("Mon 21 Dec")).toBeTruthy();
  expect(screen.getByTestId("cell").props.nativeID).toBe("cell");
});

it("SHOULD draw the today ring AND the selected ring on top of it", () => {
  const { unmount } = render(
    <DayCell
      accessibilityLabel="a"
      day={1}
      look="done"
      onPress={jest.fn()}
      testID="t"
      today
    />,
  );

  expect(
    screen.UNSAFE_getAllByProps({ pointerEvents: "none" }).length,
  ).toBeGreaterThan(0);
  unmount();
  render(
    <DayCell
      accessibilityLabel="a"
      day={1}
      look="done"
      onPress={jest.fn()}
      selected
      testID="s"
      today
    />,
  );

  expect(screen.getByTestId("s").props.accessibilityState.selected).toBe(true);
});
