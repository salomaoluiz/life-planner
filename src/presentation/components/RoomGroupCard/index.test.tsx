import { StyleSheet, Text } from "react-native";

import { render, screen } from "@tests";

import RoomGroupCard from "./index";

it("SHOULD draw the card with radius 18, padding 16x18, the header AND a line above every row (spec 185)", () => {
  render(
    <RoomGroupCard
      count="1 of 2"
      countTestID="group-count"
      testID="group"
      tile={<Text>tile</Text>}
      title="Kitchen"
    >
      <Text>row a</Text>
      <Text>row b</Text>
    </RoomGroupCard>,
  );

  expect(StyleSheet.flatten(screen.getByTestId("group").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 18,
      gap: 6,
      paddingHorizontal: 18,
      paddingVertical: 16,
    }),
  );
  expect(screen.getByText("Kitchen")).toBeTruthy();
  expect(screen.getByTestId("group-count").props.children).toBe("1 of 2");
  expect(screen.getByTestId("group").props.nativeID).toBe("group");
  expect(
    StyleSheet.flatten(screen.getByTestId("group-row-0").props.style),
  ).toEqual(expect.objectContaining({ borderTopWidth: 1, minHeight: 52 }));
});
