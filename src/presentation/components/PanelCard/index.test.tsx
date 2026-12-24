import { StyleSheet, Text } from "react-native";

import { render, screen } from "@tests";

import PanelCard from "./index";

function style(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

it("SHOULD be an 18 px radius block with padding 16, gap 12 AND a 16/800 title (wide)", () => {
  render(
    <PanelCard icon="swap-horizontal" testID="panel" title="Requests · 2">
      <Text>body</Text>
    </PanelCard>,
  );

  expect(style("panel")).toEqual(
    expect.objectContaining({
      borderRadius: 18,
      borderWidth: 1,
      gap: 12,
      padding: 16,
    }),
  );
  expect(style("panel-title")).toEqual(
    expect.objectContaining({ fontSize: 16, fontWeight: "800" }),
  );
  expect(screen.getByTestId("panel").props.accessibilityLabel).toBe(
    "Requests · 2",
  );
});

it("SHOULD be a 16 px radius block with padding 14, gap 10 AND a 15/800 title WHEN compact", () => {
  render(
    <PanelCard compact icon="swap-horizontal" testID="panel" title="T">
      <Text>body</Text>
    </PanelCard>,
  );

  expect(style("panel")).toEqual(
    expect.objectContaining({ borderRadius: 16, gap: 10, padding: 14 }),
  );
  expect(style("panel-title").fontSize).toBe(15);
});
