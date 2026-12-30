import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import NoteBox from "./index";

function root() {
  return StyleSheet.flatten(screen.getByTestId("note").props.style);
}

it("SHOULD be the accent hint box by default: radius 12, padding 12x14, 13/600 (spec 180)", () => {
  render(<NoteBox testID="note" text="Quiet hours" />);

  expect(root()).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accentSoft,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByText("Quiet hours").props.style),
  ).toEqual(
    expect.objectContaining({
      color: lightTheme.colors.accentText,
      fontSize: 13,
    }),
  );
});

it("SHOULD be the centered state box WHEN variant is state: radius 14, padding 20, 14/700 (spec 180)", () => {
  render(<NoteBox testID="note" text="Muted" variant="state" />);

  expect(root()).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.background,
      borderRadius: 14,
      padding: 20,
    }),
  );
  expect(StyleSheet.flatten(screen.getByText("Muted").props.style)).toEqual(
    expect.objectContaining({ fontSize: 14, textAlign: "center" }),
  );
});
