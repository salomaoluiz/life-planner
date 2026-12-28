import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import ExpenseSectionLabel from "./index";

function textStyle(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

it("SHOULD draw the amber 12/800 label for the suggestions (spec 187)", () => {
  render(
    <ExpenseSectionLabel
      label="SUGGESTIONS"
      testID="label"
      tone="suggestions"
    />,
  );

  expect(textStyle("SUGGESTIONS")).toEqual(
    expect.objectContaining({
      color: "#B45309",
      fontSize: 12,
      fontWeight: "800",
    }),
  );
  expect(screen.getByTestId("label").props.nativeID).toBe("label");
});

it("SHOULD draw the muted label with 6 px of air above it AND 11/800 on the phone", () => {
  const { rerender } = render(
    <ExpenseSectionLabel label="ALL" testID="label" tone="muted" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("label").props.style)).toEqual(
    expect.objectContaining({ paddingTop: 6 }),
  );
  expect(textStyle("ALL").color).toBe("#5A6273");

  rerender(
    <ExpenseSectionLabel
      label="ALL"
      size="compact"
      testID="label"
      tone="muted"
    />,
  );

  expect(textStyle("ALL").fontSize).toBe(11);
  expect(StyleSheet.flatten(screen.getByTestId("label").props.style)).toEqual(
    expect.objectContaining({ paddingTop: 0 }),
  );
});
