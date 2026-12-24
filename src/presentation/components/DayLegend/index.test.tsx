import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import DayLegend from "./index";

const ITEMS = [
  { label: "Done", look: "done" },
  { label: "Missed", look: "missed" },
  { label: "Off schedule", look: "off" },
] as const;

it("SHOULD draw a 14 px swatch per look AND a round 10 px dot for off schedule", () => {
  render(<DayLegend items={[...ITEMS]} testID="legend" />);

  expect(screen.getByText("Done")).toBeTruthy();
  expect(
    StyleSheet.flatten(screen.getByTestId("legend-done").props.style),
  ).toEqual(
    expect.objectContaining({ borderRadius: 4, height: 14, width: 14 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("legend-off").props.style),
  ).toEqual(
    expect.objectContaining({ borderRadius: 5, height: 10, width: 10 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("legend-missed").props.style),
  ).toEqual(
    expect.objectContaining({ borderStyle: "dashed", borderWidth: 1.5 }),
  );
});

it("SHOULD use the 12 px swatch AND the 8 px dot on the phone", () => {
  render(<DayLegend compact items={[...ITEMS]} testID="legend" />);

  expect(
    StyleSheet.flatten(screen.getByTestId("legend-done").props.style),
  ).toEqual(
    expect.objectContaining({ borderRadius: 3, height: 12, width: 12 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("legend-off").props.style),
  ).toEqual(expect.objectContaining({ height: 8, width: 8 }));
});
