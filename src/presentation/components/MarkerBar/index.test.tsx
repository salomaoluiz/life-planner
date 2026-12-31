import { StyleSheet } from "react-native";

import { screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { setup } from "./mocks/index.mocks";

function style(id: string) {
  return StyleSheet.flatten(screen.getByTestId(id).props.style);
}

it("SHOULD expose the text value AND the percentage", () => {
  setup({ fillRatio: 0.5 });

  const bar = screen.getByTestId("bar");

  expect(bar.props.accessibilityLabel).toBe("21 points, average 11.3");
  expect(bar.props.accessibilityRole).toBe("progressbar");
  expect(bar.props.accessibilityValue.now).toBe(50);
  expect(style("bar-fill").width).toBe("50%");
});

it.each([
  [2, "100%"],
  [-1, "0%"],
  [Number.NaN, "0%"],
])("SHOULD clamp the fill %s to %s", (fillRatio, width) => {
  setup({ fillRatio });

  expect(style("bar-fill").width).toBe(width);
});

it("SHOULD draw no marker without a ratio AND place it by the ratio, clamped", () => {
  setup();
  expect(screen.queryByTestId("bar-marker")).toBeNull();
});

it("SHOULD place the marker 2 wide, 6 px taller than the track, 3 px above it", () => {
  setup({ height: 12, markerRatio: 0.49 });

  expect(style("bar-marker")).toMatchObject({
    height: 18,
    left: "49%",
    top: -3,
    width: 2,
  });
});

it.each([
  [5, "100%"],
  [-5, "0%"],
])("SHOULD clamp the marker %s to %s", (markerRatio, left) => {
  setup({ markerRatio });

  expect(style("bar-marker").left).toBe(left);
});

it("SHOULD round the track by its height AND paint done with income", () => {
  setup({ height: 6, tone: "done" });

  expect(style("bar-fill")).toMatchObject({
    backgroundColor: lightTheme.colors.income,
    borderRadius: 3,
    height: 6,
  });
});

it("SHOULD paint planned with the accent", () => {
  setup({ height: 10 });

  expect(style("bar-fill")).toMatchObject({
    backgroundColor: lightTheme.colors.accent,
    borderRadius: 5,
  });
});

it.each([
  ["accent", lightTheme.colors.accent],
  ["income", lightTheme.colors.income],
  ["warning", lightTheme.colors.warning],
] as const)(
  "SHOULD paint the person tone %s on the fill (spec 183)",
  (tone, color) => {
    setup({ markerRatio: 0.5, tone });

    expect(style("bar-fill").backgroundColor).toBe(color);
    expect(style("bar-marker").width).toBe(2);
  },
);

it("SHOULD paint the exact colour of a routine over the tone (spec 183)", () => {
  setup({ color: "#123456", height: 8 });

  expect(style("bar-fill")).toMatchObject({
    backgroundColor: "#123456",
    borderRadius: 4,
    height: 8,
  });
});
