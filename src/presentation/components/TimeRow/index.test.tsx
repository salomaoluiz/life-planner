import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import TimeRow from "./index";

function root() {
  return StyleSheet.flatten(screen.getByTestId("row").props.style);
}

it("SHOULD render the time, the title AND the sub line", () => {
  render(
    <TimeRow sub="any member" testID="row" time="Today 19:00" title="Water" />,
  );

  expect(screen.getByText("Today 19:00")).toBeOnTheScreen();
  expect(screen.getByText("Water")).toBeOnTheScreen();
  expect(screen.getByText("any member")).toBeOnTheScreen();
});

it("SHOULD render no sub line WHEN none is given", () => {
  render(<TimeRow testID="row" time="08:00" title="Water" />);

  expect(screen.queryByText("any member")).toBeNull();
});

it.each([
  ["dialog", 14, 10, 10, 86],
  ["preview", 12, 10, 0, 52],
  ["sheet", 12, 9, 9, 76],
] as const)(
  "SHOULD use the %s numbers: gap %i, padding %i/%i, time column %i (spec 180)",
  (variant, gap, paddingTop, paddingBottom, width) => {
    render(
      <TimeRow testID="row" time="08:00" title="Water" variant={variant} />,
    );

    expect(root()).toEqual(
      expect.objectContaining({
        borderTopColor: lightTheme.colors.surfaceRaised,
        borderTopWidth: 1,
        gap,
        paddingBottom,
        paddingTop,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("row-time").props.style),
    ).toEqual(expect.objectContaining({ width }));
  },
);

it("SHOULD paint the time in the accent text color AND grey it WHEN greyed", () => {
  const { rerender } = render(<TimeRow time="08:00" title="Water" />);

  expect(StyleSheet.flatten(screen.getByText("08:00").props.style).color).toBe(
    lightTheme.colors.accentText,
  );

  rerender(<TimeRow greyed time="08:00" title="Water" />);

  expect(StyleSheet.flatten(screen.getByText("Water").props.style).color).toBe(
    lightTheme.colors.textSecondary,
  );
  expect(
    StyleSheet.flatten(screen.getByText("08:00").props.style).color,
  ).not.toBe(lightTheme.colors.accentText);
});
