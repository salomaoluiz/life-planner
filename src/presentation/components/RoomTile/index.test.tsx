import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import RoomTile from "./index";

it.each([
  [40, 12],
  [36, 10],
  [32, 10],
] as const)(
  "SHOULD draw the %s px tile with radius %s (spec 185)",
  (size, radius) => {
    render(<RoomTile color="#6D28D9" icon="sofa" size={size} testID="tile" />);

    expect(StyleSheet.flatten(screen.getByTestId("tile").props.style)).toEqual(
      expect.objectContaining({
        backgroundColor: "#F1EAFE",
        borderRadius: radius,
        height: size,
        width: size,
      }),
    );
  },
);

it("SHOULD draw the glyph on the 40 px tile AND no glyph on the dot tiles", () => {
  const { rerender } = render(
    <RoomTile color="#6D28D9" icon="sofa" size={40} testID="tile" />,
  );

  expect(screen.getByTestId("tile-icon")).toBeTruthy();

  rerender(<RoomTile color="#6D28D9" icon="sofa" size={36} testID="tile" />);

  expect(screen.queryByTestId("tile-icon")).toBeNull();
});
