import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import DashedNote from "./index";

it("SHOULD be a 1 px dashed box with radius 14, padding 12x14 AND 12/600 text", () => {
  render(<DashedNote testID="note" text="You can cancel." />);

  expect(StyleSheet.flatten(screen.getByTestId("note").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      borderStyle: "dashed",
      borderWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("note-text").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 12, fontWeight: "600" }));
  expect(screen.getByTestId("note-text").props.children).toBe(
    "You can cancel.",
  );
});
