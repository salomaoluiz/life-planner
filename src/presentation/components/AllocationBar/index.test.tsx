import { fireEvent, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { render } from "@tests";

import AllocationBar from "./index";

const segments = [
  { id: "a", label: "Stocks 60%", share: 0.6, tint: "#111" },
  { id: "b", label: "FIIs 40%", share: 0.4, tint: "#222" },
];

function setup(activeId: null | string = null) {
  const onSegmentPress = jest.fn();

  render(
    <AllocationBar
      accessibilityLabel="Allocation"
      activeId={activeId}
      chipTestID={(id) => `chip-${id}`}
      onSegmentPress={onSegmentPress}
      segments={segments}
      testID="bar"
    />,
  );

  return { onSegmentPress };
}

it("SHOULD draw a segment AND a chip per class with the label", () => {
  setup();

  expect(screen.getByLabelText("Allocation")).toBeOnTheScreen();
  expect(
    StyleSheet.flatten(screen.getByTestId("bar-a").props.style),
  ).toMatchObject({
    backgroundColor: "#111",
    flex: 0.6,
    opacity: 1,
  });
  expect(screen.getByTestId("chip-b")).toBeOnTheScreen();
  expect(screen.getAllByText("FIIs 40%").length).toBeGreaterThan(0);
});

it("SHOULD call back with the id from a segment AND from a chip", () => {
  const { onSegmentPress } = setup();

  fireEvent.press(screen.getByTestId("bar-b"));
  fireEvent.press(screen.getByTestId("chip-a"));

  expect(onSegmentPress).toHaveBeenNthCalledWith(1, "b");
  expect(onSegmentPress).toHaveBeenNthCalledWith(2, "a");
});

it("SHOULD dim the other segments WHEN one is active", () => {
  setup("b");

  expect(
    StyleSheet.flatten(screen.getByTestId("bar-a").props.style),
  ).toMatchObject({
    opacity: 0.3,
  });
  expect(
    StyleSheet.flatten(screen.getByTestId("bar-b").props.style),
  ).toMatchObject({ opacity: 1 });
});

it("SHOULD keep a tiny share visible", () => {
  render(
    <AllocationBar
      accessibilityLabel="x"
      onSegmentPress={jest.fn()}
      segments={[{ id: "z", label: "Z 0%", share: 0, tint: "#333" }]}
      testID="zero"
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("zero-z").props.style),
  ).toMatchObject({
    flex: 0.001,
  });
});
