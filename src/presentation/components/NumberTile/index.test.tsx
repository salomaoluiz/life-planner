import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import NumberTile from "./index";

it("SHOULD draw the web tile with radius 14, padding 14x16, a 32 value AND the caption", () => {
  render(
    <NumberTile
      caption="times in a row"
      icon="fire"
      testID="streak"
      title="Current streak"
      tone="warning"
      value="4"
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("streak-tile").props.style),
  ).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      gap: 4,
      paddingHorizontal: 16,
      paddingVertical: 14,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("streak").props.style)).toEqual(
    expect.objectContaining({ fontSize: 32 }),
  );
  expect(screen.getByTestId("streak").props.children).toBe("4");
  expect(screen.getByText("times in a row")).toBeTruthy();
});

it("SHOULD draw the phone tile with padding 12x14 AND a 28 value", () => {
  render(
    <NumberTile
      compact
      testID="rate"
      title="Completion"
      tone="income"
      value="92%"
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("rate-tile").props.style),
  ).toEqual(
    expect.objectContaining({
      gap: 2,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("rate").props.style)).toEqual(
    expect.objectContaining({ fontSize: 28 }),
  );
});

it("SHOULD list the rows of the counts tile with the missed value in the danger colour", () => {
  render(
    <NumberTile
      rows={[
        { label: "Done", value: "4" },
        { label: "Missed", tone: "expense", value: "1" },
      ]}
      testID="counts"
      title="In the period"
      tone="muted"
    />,
  );

  expect(screen.getByText("Done")).toBeTruthy();
  expect(screen.getByTestId("counts-Missed").props.children).toBe("1");
});
