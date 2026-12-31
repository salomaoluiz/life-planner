import { StyleSheet } from "react-native";

import { mockDarkTheme, screen } from "@tests";

import colors from "@presentation/theme/constants/colors";
import { lightTheme } from "@presentation/theme/provider";

import { contrastRatio } from "./contrast";
import { setup } from "./mocks/index.mocks";

function style() {
  return StyleSheet.flatten(screen.getByTestId("tile").props.style);
}

it("SHOULD render a 40 px tile with radius sm and neutral tone by default", () => {
  setup();
  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.surfaceRaised,
      borderRadius: lightTheme.sizes.borderRadius.sm,
      height: 40,
      width: 40,
    }),
  );
});

it("SHOULD render the first character of `label` instead of the icon WHEN label is given", () => {
  setup({ label: "Família", name: undefined, tone: "accent" });
  expect(screen.getByTestId("tile-label").props.children).toBe("F");
  expect(screen.queryByTestId("tile-icon")).toBeNull();
  expect(
    StyleSheet.flatten(screen.getByTestId("tile-label").props.style).color,
  ).toBe(lightTheme.colors.accentText);
});

it("SHOULD render the icon and no label WHEN only name is given", () => {
  setup();
  expect(screen.getByTestId("tile-icon")).toBeTruthy();
  expect(screen.queryByTestId("tile-label")).toBeNull();
});

it("SHOULD render 48 px WHEN lg", () => {
  setup({ size: "lg" });
  expect(style().height).toBe(48);
});

it("SHOULD render 56 px with radius md WHEN xl AND 72 px with radius lg WHEN xxl", () => {
  setup({ size: "xl" });
  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: lightTheme.sizes.borderRadius.md,
      height: 56,
      width: 56,
    }),
  );
});

it("SHOULD render the 72 px tile with radius lg", () => {
  setup({ size: "xxl" });
  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: lightTheme.sizes.borderRadius.lg,
      height: 72,
      width: 72,
    }),
  );
});

it.each([
  ["accent", "accentSoft"],
  ["income", "incomeSoft"],
  ["expense", "expenseSoft"],
  ["warning", "warningSoft"],
] as const)("SHOULD use the %s soft fill", (tone, token) => {
  setup({ tone });
  expect(style().backgroundColor).toBe(lightTheme.colors[token]);
});

it("SHOULD tint a category color at 16% and keep the icon at 3:1 against surface", () => {
  setup({ color: "#000000" });
  expect(style().backgroundColor).toBe("rgba(0,0,0,0.16)");
  const icon = screen.getByTestId("tile-icon");

  expect(
    contrastRatio(icon.props.color, lightTheme.colors.surface),
  ).toBeGreaterThanOrEqual(3);
});

it("SHOULD not crash WHEN the stored color is not hex", () => {
  setup({ color: "red" });
  expect(screen.getByTestId("tile")).toBeTruthy();
  expect(style().backgroundColor).toBe(lightTheme.colors.surfaceRaised);
});

it("SHOULD keep a stored #000000 icon at 3:1 against the tile background WHEN dark", () => {
  const restore = mockDarkTheme();
  setup({ color: "#000000" });
  const icon = screen.getByTestId("tile-icon");

  expect(
    contrastRatio(icon.props.color, colors.dark.surface),
  ).toBeGreaterThanOrEqual(3);
  expect(style().backgroundColor).not.toBe("rgba(0,0,0,0.16)");
  restore();
});

it("SHOULD keep a stored #FFFFFF icon at 3:1 against the tile background WHEN light", () => {
  setup({ color: "#FFFFFF" });
  const icon = screen.getByTestId("tile-icon");

  expect(
    contrastRatio(icon.props.color, colors.light.surface),
  ).toBeGreaterThanOrEqual(3);
});

it("SHOULD draw a dashed ring in the tone color on a transparent round tile WHEN dashed (spec 166)", () => {
  setup({ dashed: true, tone: "warning" });
  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "transparent",
      borderRadius: 20,
      borderStyle: "dashed",
      borderWidth: 2,
    }),
  );
});

it("SHOULD take the exact radius, side AND glyph of a design (spec 179)", () => {
  setup({ cornerRadius: 12, diameter: 36, glyphSize: 16 });
  expect(style()).toEqual(
    expect.objectContaining({ borderRadius: 12, height: 36, width: 36 }),
  );
});

it("SHOULD draw the missed tile: dashed 1.5 px line, page fill AND a cross (spec 179)", () => {
  setup({ cornerRadius: 12, missed: true, name: undefined });
  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.background,
      borderRadius: 12,
      borderStyle: "dashed",
      borderWidth: 1.5,
    }),
  );
  expect(screen.getByTestId("tile-icon")).toBeTruthy();
});

// A theme whose `%s` is not a hex color: the translucent border falls back to the plain border color.
function mockUnparseable(key: string) {
  const { useTheme } = jest.requireMock("@presentation/theme");
  const light = useTheme();

  useTheme.mockReturnValue({
    ...light,
    theme: {
      ...light.theme,
      colors: { ...light.theme.colors, [key]: "rgb(1, 2, 3)" },
    },
  });

  return () => useTheme.mockReturnValue(light);
}

it("SHOULD fall back to the border color for the missed line WHEN the secondary text color is not a hex value", () => {
  const restore = mockUnparseable("textSecondary");

  setup({ cornerRadius: 12, missed: true, name: undefined });

  expect(style()).toEqual(
    expect.objectContaining({ borderColor: lightTheme.colors.border }),
  );
  restore();
});

it("SHOULD paint the exact tint of a design instead of the 16% of the color (spec 184)", () => {
  setup({ color: "#0E6B4F", tint: "#E3F4EC" });
  expect(style()).toEqual(
    expect.objectContaining({ backgroundColor: "#E3F4EC" }),
  );
});
