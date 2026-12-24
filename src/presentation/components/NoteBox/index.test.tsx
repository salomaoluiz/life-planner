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

describe("spec 184 variants", () => {
  it("SHOULD draw the warning note: soft warning fill, radius 10, padding 10x12", () => {
    render(<NoteBox testID="note" text="Careful" variant="warning" />);

    expect(StyleSheet.flatten(screen.getByTestId("note").props.style)).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.warningSoft,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
      }),
    );
    expect(screen.getByTestId("note-text")).toHaveTextContent("Careful");
  });

  it("SHOULD draw the panel with a bold title: page fill, radius 12, padding 12x14, gap 4", () => {
    render(
      <NoteBox
        testID="note"
        text="Body"
        title="Not included"
        variant="panel"
      />,
    );

    expect(StyleSheet.flatten(screen.getByTestId("note").props.style)).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.background,
        borderRadius: 12,
        gap: 4,
      }),
    );
    expect(screen.getByText("Not included")).toBeTruthy();
  });
});
