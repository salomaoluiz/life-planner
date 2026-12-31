import { StyleSheet, Text } from "react-native";

import { render, screen } from "@tests";

import StickyActionBar from "./index";

it("SHOULD pin the bar to the bottom with padding 12x16 (24 below) AND a 1 px line above it (spec 187)", () => {
  render(
    <StickyActionBar testID="bar">
      <Text>Link</Text>
    </StickyActionBar>,
  );

  const bar = screen.getByTestId("bar");

  expect(StyleSheet.flatten(bar.props.style)).toEqual(
    expect.objectContaining({
      borderTopWidth: 1,
      bottom: 0,
      paddingBottom: 24,
      paddingHorizontal: 16,
      paddingTop: 12,
      position: "absolute",
    }),
  );
  expect(bar.props.nativeID).toBe("bar");
  expect(screen.getByText("Link")).toBeTruthy();
});
