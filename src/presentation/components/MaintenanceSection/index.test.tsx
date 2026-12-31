import { StyleSheet, Text } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import MaintenanceSection from "./index";

it("SHOULD draw the card with radius 18 AND no line above the first row (spec 185)", () => {
  render(
    <MaintenanceSection count="2 tasks" danger testID="section" title="Overdue">
      <Text testID="row-1">one</Text>
      <Text testID="row-2">two</Text>
    </MaintenanceSection>,
  );

  const first = screen.getByTestId("section-row-0");
  const second = screen.getByTestId("section-row-1");

  expect(StyleSheet.flatten(first.props.style)?.borderTopWidth).toBeUndefined();
  expect(StyleSheet.flatten(second.props.style)).toEqual(
    expect.objectContaining({
      borderTopColor: lightTheme.colors.surfaceRaised,
      borderTopWidth: 1,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("section-card").props.style),
  ).toEqual(expect.objectContaining({ borderRadius: 18, borderWidth: 1 }));
});

it("SHOULD show the title in the danger color AND the count", () => {
  render(
    <MaintenanceSection count="2 tasks" danger testID="section" title="Overdue">
      <Text>one</Text>
    </MaintenanceSection>,
  );

  expect(
    StyleSheet.flatten(screen.getByText("Overdue").props.style).color,
  ).toBe(lightTheme.colors.expense);
  expect(screen.getByTestId("section-count")).toBeTruthy();
});
