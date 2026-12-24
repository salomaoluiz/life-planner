import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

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

it("SHOULD tint the expense tone with the soft red AND the danger title (spec 183)", () => {
  render(
    <NumberTile testID="missed" title="Missed" tone="expense" value="17" />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("missed-tile").props.style),
  ).toEqual(
    expect.objectContaining({ backgroundColor: lightTheme.colors.expenseSoft }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("missed-title").props.style),
  ).toEqual(expect.objectContaining({ color: lightTheme.colors.expense }));
});

it("SHOULD draw the tight tile with radius 12, padding 10x12, gap 0 AND a 26 value (spec 183)", () => {
  render(
    <NumberTile
      caption="Nov: 118"
      density="tight"
      testID="done"
      title="Done"
      tone="muted"
      value="93"
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("done-tile").props.style),
  ).toEqual(
    expect.objectContaining({
      borderRadius: 12,
      gap: 0,
      paddingHorizontal: 12,
      paddingVertical: 10,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("done").props.style)).toEqual(
    expect.objectContaining({ fontSize: 26 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("done-caption").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 11 }));
});
