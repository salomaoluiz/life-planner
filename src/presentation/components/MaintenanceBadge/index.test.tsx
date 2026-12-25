import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import MaintenanceBadge from "./index";

function style() {
  return StyleSheet.flatten(screen.getByTestId("badge").props.style);
}

it("SHOULD draw the 24 px badge with radius 12, padding 9 AND the amber pair (spec 185)", () => {
  render(<MaintenanceBadge label="Maintenance" testID="badge" />);

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFF4E0",
      borderRadius: 12,
      height: 24,
      paddingHorizontal: 9,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByText("Maintenance").props.style),
  ).toEqual(expect.objectContaining({ color: "#93370D", fontSize: 12 }));
});

it("SHOULD draw the 22 px badge WHEN compact", () => {
  render(
    <MaintenanceBadge label="Maintenance" size="compact" testID="badge" />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: 11,
      height: 22,
      paddingHorizontal: 8,
    }),
  );
});
