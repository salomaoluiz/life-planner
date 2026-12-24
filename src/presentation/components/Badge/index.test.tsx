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

it("SHOULD be the 22 px list tag: radius 11, padding 0x8, 12/800 (spec 179)", () => {
  setup({ size: "tag" });
  expect(root()).toEqual(
    expect.objectContaining({
      borderRadius: 11,
      height: 22,
      paddingHorizontal: 8,
      paddingVertical: 0,
    }),
  );
  expect(label()).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "800" }),
  );
});

it("SHOULD be the wrapping alert note: radius 8, padding 4x6, 11/800 (spec 179)", () => {
  setup({ size: "note", tone: "warning" });
  expect(root()).toEqual(
    expect.objectContaining({
      borderRadius: 8,
      paddingHorizontal: 6,
      paddingVertical: 4,
    }),
  );
  expect(label()).toEqual(
    expect.objectContaining({ fontSize: 11, fontWeight: "800" }),
  );
});

it("SHOULD be the 20 px phone tag: radius 10, padding 0x7, 11/800 (spec 179)", () => {
  setup({ size: "tagCompact" });
  expect(root()).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      height: 20,
      paddingHorizontal: 7,
    }),
  );
  expect(label()).toEqual(
    expect.objectContaining({ fontSize: 11, fontWeight: "800" }),
  );
});

it.each([
  ["notice", 22, 11, 8, 11],
  ["pill", 32, 16, 12, 13],
  ["pillCompact", 28, 14, 10, 12],
] as const)(
  "SHOULD be the %s badge: height %i, radius %i, padding 0x%i, %ipx / 800 (spec 180)",
  (size, height, borderRadius, paddingHorizontal, fontSize) => {
    setup({ size });
    expect(root()).toEqual(
      expect.objectContaining({
        borderRadius,
        height,
        paddingHorizontal,
        paddingVertical: 0,
      }),
    );
    expect(label().fontSize).toBe(fontSize);
    expect(label().fontWeight).toBe("800");
  },
);

it("SHOULD uppercase the notice badge with a 0.05em letter spacing (spec 180)", () => {
  setup({ size: "notice" });
  expect(label().textTransform).toBe("uppercase");
  expect(label().letterSpacing).toBeCloseTo(0.55);
});

it("SHOULD strike the label through WHEN struck (spec 180)", () => {
  setup({ size: "pill", struck: true });
  expect(label().textDecorationLine).toBe("line-through");
});

it("SHOULD NOT strike the label WHEN not struck", () => {
  setup({ size: "pill" });
  expect(label().textDecorationLine).toBeUndefined();
});

it("SHOULD be the 22 px Home badge: radius 11, padding 0x8, 11/800 (spec 181)", () => {
  setup({ size: "home" });
  expect(root()).toEqual(
    expect.objectContaining({
      borderRadius: 11,
      height: 22,
      paddingHorizontal: 8,
    }),
  );
  expect(label()).toEqual(
    expect.objectContaining({ fontSize: 11, fontWeight: "800" }),
  );
});

it("SHOULD be the 28 px task chip: radius 14, padding 0x10, gap 5, 13/800 AND carry the native id (spec 182)", () => {
  setup({
    accessibilityLabel: "Current streak: 4 times",
    icon: "fire",
    size: "chip",
  });
  expect(root()).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      gap: 5,
      height: 28,
      paddingHorizontal: 10,
    }),
  );
  expect(label()).toEqual(
    expect.objectContaining({ fontSize: 13, fontWeight: "800" }),
  );
  expect(screen.getByTestId("badge").props.nativeID).toBe("badge");
});

it("SHOULD NOT set a native id on the other sizes", () => {
  setup({ size: "pill" });
  expect(screen.getByTestId("badge").props.nativeID).toBeUndefined();
});
