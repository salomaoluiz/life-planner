import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import TintCard from "./index";

it("SHOULD draw the web rule card with radius 18 AND padding 16x20", () => {
  render(
    <TintCard lines={["One.", "Two."]} testID="rule" title="How we count" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("rule").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 18,
      paddingHorizontal: 20,
      paddingVertical: 16,
    }),
  );
  expect(screen.getByText("One.")).toBeTruthy();
  expect(screen.getByText("Two.")).toBeTruthy();
});

it("SHOULD draw the phone rule card with radius 16 AND padding 12x14", () => {
  render(
    <TintCard compact lines={["One."]} testID="rule" title="How we count" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("rule").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
});

it("SHOULD draw the notice with an icon, radius 14 AND padding 12x14", () => {
  render(
    <TintCard
      icon="information-outline"
      lines={["Body"]}
      testID="notice"
      title="Schedule changed"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("notice").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
});
