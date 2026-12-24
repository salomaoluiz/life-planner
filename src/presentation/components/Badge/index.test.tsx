import { StyleSheet } from "react-native";

import { screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { setup } from "./mocks/index.mocks";

function label() {
  return StyleSheet.flatten(screen.getByTestId("badge-label").props.style);
}

function root() {
  return StyleSheet.flatten(screen.getByTestId("badge").props.style);
}

it("SHOULD render a neutral pill by default", () => {
  setup();
  expect(screen.getByTestId("badge-label").props.children).toBe("Expired");
  expect(root().backgroundColor).toBe(lightTheme.colors.surfaceRaised);
  expect(root().borderRadius).toBe(lightTheme.sizes.borderRadius.full);
  expect(label().color).toBe(lightTheme.colors.textSecondary);
});

it.each([
  ["accent", "accentSoft", "accentText"],
  ["income", "incomeSoft", "income"],
  ["expense", "expenseSoft", "expense"],
  ["warning", "warningSoft", "warning"],
] as const)("SHOULD paint tone %s", (tone, bg, fg) => {
  setup({ tone });
  expect(root().backgroundColor).toBe(lightTheme.colors[bg]);
  expect(label().color).toBe(lightTheme.colors[fg]);
});

it("SHOULD use the caption size with bold weight", () => {
  setup();
  expect(label().fontSize).toBe(lightTheme.typography.caption.fontSize);
  expect(label().fontWeight).toBe(lightTheme.typography.heading.fontWeight);
});

it("SHOULD draw an icon before the label WHEN given (the favorite star, spec 094)", () => {
  setup({ icon: "star", tone: "warning" });

  expect(screen.getByTestId("badge-icon").props.source).toBe("star");
});

it("SHOULD draw no icon by default", () => {
  setup();

  expect(screen.queryByTestId("badge-icon")).toBeNull();
});

it("SHOULD be the soft row badge: radius 10, padding 4x10, 12/800 (spec 177)", () => {
  setup({ tone: "warning", variant: "soft" });
  expect(root()).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 4,
    }),
  );
  expect(label()).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "800" }),
  );
  expect(root().backgroundColor).toBe(lightTheme.colors.warningSoft);
});

it("SHOULD be the compact phone badge: radius 9, padding 3x8, 11/800 (spec 177)", () => {
  setup({ size: "compact", variant: "soft" });
  expect(root()).toEqual(
    expect.objectContaining({
      borderRadius: 9,
      paddingHorizontal: 8,
      paddingVertical: 3,
    }),
  );
  expect(label()).toEqual(
    expect.objectContaining({ fontSize: 11, fontWeight: "800" }),
  );
});
