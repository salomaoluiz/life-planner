import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import CountPill from "./index";

function style() {
  return StyleSheet.flatten(screen.getByTestId("pill").props.style);
}

it("SHOULD be a 22 px pill with the accent fill by default", () => {
  render(<CountPill count={3} testID="pill" />);

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accent,
      borderRadius: 11,
      height: 22,
      minWidth: 22,
      paddingHorizontal: 6,
    }),
  );
  expect(screen.getByText("3")).toBeTruthy();
});

it("SHOULD use the expense fill WHEN the tone is danger", () => {
  render(<CountPill count={2} testID="pill" tone="danger" />);

  expect(style().backgroundColor).toBe(lightTheme.colors.expense);
});

it("SHOULD cap the number at 99+", () => {
  render(<CountPill count={120} testID="pill" />);

  expect(screen.getByText("99+")).toBeTruthy();
});

it("SHOULD render nothing at 0", () => {
  render(<CountPill count={0} testID="pill" />);

  expect(screen.queryByTestId("pill")).toBeNull();
});

it("SHOULD speak the accessibility label", () => {
  render(<CountPill accessibilityLabel="3 overdue of yours" count={3} />);

  expect(screen.getByLabelText("3 overdue of yours")).toBeTruthy();
});
