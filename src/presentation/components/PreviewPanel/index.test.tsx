import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import PreviewPanel from "./index";

it("SHOULD draw the web panel with radius 14 AND padding 14x16 (spec 185)", () => {
  render(
    <PreviewPanel
      hint="After it is done"
      label="NEXT DATES"
      testID="panel"
      value="Overdue since 2026-11-12"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("panel").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accentSoft,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 14,
    }),
  );
  expect(screen.getByText("NEXT DATES")).toBeTruthy();
  expect(screen.getByText("After it is done")).toBeTruthy();
});

it("SHOULD draw the compact panel with radius 12 AND padding 12x14", () => {
  render(<PreviewPanel testID="panel" value="Next time" variant="compact" />);

  expect(StyleSheet.flatten(screen.getByTestId("panel").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
});

it("SHOULD draw only the line WHEN the variant is line", () => {
  render(<PreviewPanel testID="panel" value="Next time" variant="line" />);

  expect(screen.getByTestId("panel")).toBeTruthy();
  expect(screen.queryByTestId("panel-value")).toBeNull();
});
