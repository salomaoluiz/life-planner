import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { NO_ROOM_COLOR, roomTint } from "@domain/services/routine/roomTint";

import RoomBadge from "./index";

it("SHOULD draw the 22 px tag with radius 11, padding 8 AND the exact tint of the room (spec 185)", () => {
  render(<RoomBadge color="#C2410C" label="Kitchen" testID="badge" />);

  expect(StyleSheet.flatten(screen.getByTestId("badge").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFEDE0",
      borderRadius: 11,
      gap: 6,
      height: 22,
      paddingHorizontal: 8,
    }),
  );
  expect(screen.getByText("Kitchen")).toBeTruthy();
});

it("SHOULD draw the 20 px tag for the compact size", () => {
  render(
    <RoomBadge color="#0E7490" label="Bath" size="tagCompact" testID="badge" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("badge").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      height: 20,
      paddingHorizontal: 7,
    }),
  );
});

it("SHOULD use the neutral color WHEN the task has no room", () => {
  render(<RoomBadge color={null} label="No room" testID="badge" />);

  expect(
    StyleSheet.flatten(screen.getByTestId("badge").props.style).backgroundColor,
  ).toBe(roomTint(NO_ROOM_COLOR));
});
