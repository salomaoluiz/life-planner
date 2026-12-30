import { StyleSheet } from "react-native";

import { screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { setup } from "./mocks/index.mocks";

function now() {
  return screen.getByTestId("progress").props.accessibilityValue.now;
}

it("SHOULD expose the progress as an accessible percentage", () => {
  setup({ progress: 0.5 });

  expect(screen.getByTestId("progress").props.accessibilityRole).toBe(
    "progressbar",
  );
  expect(screen.getByTestId("progress").props.accessibilityLabel).toBe(
    "25% used",
  );
  expect(now()).toBe(50);
  expect(
    StyleSheet.flatten(screen.getByTestId("progress-fill").props.style).width,
  ).toBe("50%");
});

it.each([
  [2, 100],
  [-1, 0],
  [Number.NaN, 0],
])("SHOULD clamp %s to %s", (progress, expected) => {
  setup({ progress });

  expect(now()).toBe(expected);
});

it("SHOULD paint the fill with the accent by default and expense on request", () => {
  setup();
  expect(
    StyleSheet.flatten(screen.getByTestId("progress-fill").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.accent);
});

it("SHOULD paint the fill with the expense color WHEN tone is expense", () => {
  setup({ tone: "expense" });
  expect(
    StyleSheet.flatten(screen.getByTestId("progress-fill").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.expense);
});

it("SHOULD paint the fill with the income color WHEN tone is income (spec 174)", () => {
  setup({ tone: "income" });
  expect(
    StyleSheet.flatten(screen.getByTestId("progress-fill").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.income);
});

it("SHOULD paint the fill with the warning color WHEN tone is warning (spec 170)", () => {
  setup({ tone: "warning" });
  const color = StyleSheet.flatten(
    screen.getByTestId("progress-fill").props.style,
  ).backgroundColor;

  expect(color).toBeDefined();
  expect(color).not.toBe(lightTheme.colors.accent);
  expect(color).not.toBe(lightTheme.colors.expense);
});

it("SHOULD draw no mark by default AND a mark at the given share on request (spec 132)", () => {
  setup();
  expect(screen.queryByTestId("progress-mark")).toBeNull();

  screen.unmount();
  setup({ markAt: 0.85 });

  expect(
    StyleSheet.flatten(screen.getByTestId("progress-mark").props.style).left,
  ).toBe("85%");
});

it("SHOULD clamp the mark into the track", () => {
  setup({ markAt: 3 });

  expect(
    StyleSheet.flatten(screen.getByTestId("progress-mark").props.style).left,
  ).toBe("100%");
});

it("SHOULD draw the thin 6 px bar (spec 178)", () => {
  setup({ thin: true });

  expect(
    StyleSheet.flatten(screen.getByTestId("progress-fill").props.style).height,
  ).toBe(6);
});

it("SHOULD draw the 10 px Home bar AND keep 8 px by default (spec 181)", () => {
  setup({ size: "home" });

  expect(
    StyleSheet.flatten(screen.getByTestId("progress-fill").props.style).height,
  ).toBe(10);

  screen.unmount();
  setup();

  expect(
    StyleSheet.flatten(screen.getByTestId("progress-fill").props.style).height,
  ).toBe(8);
});
