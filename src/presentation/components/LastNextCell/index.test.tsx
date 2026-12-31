import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import LastNextCell from "./index";

function valueColor() {
  return StyleSheet.flatten(screen.getByTestId("cell-value").props.style).color;
}

it("SHOULD draw the label, the value AND the sub line (spec 185)", () => {
  render(
    <LastNextCell
      label="Next time"
      sub="was 2026-11-12"
      testID="cell"
      value="Overdue for 42 days"
    />,
  );

  expect(screen.getByText("Next time")).toBeTruthy();
  expect(screen.getByText("Overdue for 42 days")).toBeTruthy();
  expect(screen.getByText("was 2026-11-12")).toBeTruthy();
});

it("SHOULD color the value by tone: danger, amber AND ink", () => {
  const { rerender } = render(
    <LastNextCell label="L" testID="cell" tone="danger" value="V" />,
  );

  expect(valueColor()).toBe(lightTheme.colors.expense);

  rerender(<LastNextCell label="L" testID="cell" tone="warning" value="V" />);

  expect(valueColor()).toBe("#B54708");

  rerender(<LastNextCell label="L" testID="cell" value="V" />);

  expect(valueColor()).toBe(lightTheme.colors.textPrimary);
});

it("SHOULD draw only the value WHEN compact", () => {
  render(<LastNextCell compact label="L" sub="S" testID="cell" value="V" />);

  expect(screen.queryByText("L")).toBeNull();
  expect(screen.queryByText("S")).toBeNull();
  expect(screen.getByText("V")).toBeTruthy();
});
