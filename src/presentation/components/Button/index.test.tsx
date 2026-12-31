import { Text as RNText, StyleSheet } from "react-native";

import { fireEvent, mockDarkTheme, screen } from "@tests";

import { Button } from "@components";
import colors from "@presentation/theme/constants/colors";
import { lightTheme } from "@presentation/theme/provider";

import { defaultProps, setup } from "./mocks/index.mocks";

function label() {
  return screen.getByTestId(`${defaultProps.testID}-label`);
}
function root() {
  return screen.getByTestId(defaultProps.testID);
}
function rootStyle() {
  return StyleSheet.flatten(root().props.style);
}

it("SHOULD call onPress and render the label", () => {
  setup();
  fireEvent.press(root());
  expect(defaultProps.onPress).toHaveBeenCalledTimes(1);
  expect(label().props.children).toBe("Button Label");
});

it.each([
  ["Primary", "accent", "onAccent"],
  ["Secondary", "surfaceRaised", "textPrimary"],
  ["Destructive", "expenseSoft", "expense"],
] as const)(
  "SHOULD paint %s with %s fill and %s label",
  (variant, fill, text) => {
    setup({ variant });
    expect(rootStyle().backgroundColor).toBe(lightTheme.colors[fill]);
    expect(StyleSheet.flatten(label().props.style).color).toBe(
      lightTheme.colors[text],
    );
  },
);

it("SHOULD give Secondary a 1 px border", () => {
  setup({ variant: "Secondary" });
  expect(rootStyle().borderWidth).toBe(1);
});

it("SHOULD paint the Ghost label with expense WHEN tone is expense", () => {
  setup({ tone: "expense", variant: "Ghost" });
  expect(StyleSheet.flatten(label().props.style).color).toBe(
    lightTheme.colors.expense,
  );
  expect(rootStyle().backgroundColor).toBeUndefined();
});

it("SHOULD ignore tone on Primary", () => {
  setup({ tone: "expense", variant: "Primary" });
  expect(StyleSheet.flatten(label().props.style).color).toBe(
    lightTheme.colors.onAccent,
  );
});

it("SHOULD render Ghost without fill", () => {
  setup({ variant: "Ghost" });
  expect(rootStyle().backgroundColor).toBeUndefined();
  expect(StyleSheet.flatten(label().props.style).color).toBe(
    lightTheme.colors.accentText,
  );
});

it.each([
  ["md", 48],
  ["lg", 54],
  ["sm", 44],
] as const)("SHOULD use height for size %s", (size, height) => {
  setup({ size });
  expect(rootStyle().height).toBe(height);
});

it("SHOULD round the small button by 12 with 18 of padding (spec 176)", () => {
  setup({ size: "sm" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 12,
    paddingHorizontal: 18,
  });
});

it("SHOULD draw the detail button 44 px, radius 12, padding 16 AND 18 on the primary (spec 178)", () => {
  setup({ size: "detail", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 16,
  });
});

it("SHOULD pad the primary detail button by 18 (spec 178)", () => {
  setup({ size: "detail" });
  expect(rootStyle().paddingHorizontal).toBe(18);
});

it("SHOULD draw the row button 44 px, radius 12, padding 14 AND 16 on the primary (spec 179)", () => {
  setup({ size: "row", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 14,
  });
  screen.unmount();
  setup({ size: "row" });
  expect(rootStyle().paddingHorizontal).toBe(16);
});

it("SHOULD draw the template dialog buttons: footer 44/12/18 (20 primary), card 36/10/14, adjust 36/10/12, pick 40/12/16, cta 48/14 (spec 184)", () => {
  setup({ size: "footer", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 12,
    height: 44,
    paddingHorizontal: 18,
  });
  screen.unmount();
  setup({ size: "footer" });
  expect(rootStyle().paddingHorizontal).toBe(20);
  screen.unmount();
  setup({ size: "card", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 36,
    paddingHorizontal: 14,
  });
  screen.unmount();
  setup({ size: "adjust", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 36,
    paddingHorizontal: 12,
  });
  screen.unmount();
  setup({ size: "pick" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 12,
    height: 40,
    paddingHorizontal: 16,
  });
  screen.unmount();
  setup({ size: "cta" });
  expect(rootStyle()).toMatchObject({ borderRadius: 14, height: 48 });
});

it("SHOULD draw the link dialog buttons 44 px high with radius 10 AND padding 18 (20 on the primary) (spec 187)", () => {
  setup({ size: "link", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 44,
    paddingHorizontal: 18,
  });
  screen.unmount();
  setup({ size: "link" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 44,
    paddingHorizontal: 20,
  });
});

it("SHOULD draw the list header button 40 px high with radius 10 AND padding 16 on the primary (spec 187)", () => {
  setup({ size: "listAction" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 40,
    paddingHorizontal: 16,
  });
  screen.unmount();
  setup({ size: "listAction", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 40,
    paddingHorizontal: 12,
  });
});

it("SHOULD stretch WHEN fullWidth", () => {
  setup({ fullWidth: true });
  expect(rootStyle().alignSelf).toBe("stretch");
});

it("SHOULD not press, keep the label and be busy WHEN loading", () => {
  setup({ loading: true });
  fireEvent.press(root());
  expect(defaultProps.onPress).not.toHaveBeenCalled();
  expect(root().props.accessibilityState.busy).toBe(true);
  expect(label().props.children).toBe("Button Label");
  expect(screen.getByTestId(`${defaultProps.testID}-spinner`)).toBeTruthy();
});

it("SHOULD not press WHEN disabled", () => {
  setup({ disabled: true });
  fireEvent.press(root());
  expect(defaultProps.onPress).not.toHaveBeenCalled();
});

it("SHOULD render the icon on the left WHEN given and no spinner", () => {
  setup({ icon: "plus" });
  expect(screen.getByTestId(`${defaultProps.testID}-icon`)).toBeTruthy();
  expect(screen.queryByTestId(`${defaultProps.testID}-spinner`)).toBeNull();
});

it("SHOULD keep the legacy names mapped", () => {
  expect(Button.Filled).toBe(Button.Primary);
  expect(Button.Outlined).toBe(Button.Secondary);
  expect(Button.Text).toBe(Button.Ghost);
});

it("SHOULD inherit the parent alignment WHEN not fullWidth", () => {
  setup();
  expect(rootStyle().alignSelf).toBeUndefined();
});

it("SHOULD keep 16 px side padding on Ghost by default", () => {
  setup({ variant: "Ghost" });
  expect(rootStyle().paddingHorizontal).toBe(16);
});

it("SHOULD drop side padding and widen the hit area WHEN Ghost is inline", () => {
  setup({ inline: true, variant: "Ghost" });
  expect(rootStyle().paddingHorizontal).toBe(0);
  expect(root().props.hitSlop).toEqual({ left: 8, right: 8 });
});

it("SHOULD ignore inline on non-Ghost variants", () => {
  setup({ inline: true });
  expect(rootStyle().paddingHorizontal).toBe(16);
  expect(root().props.hitSlop).toBeUndefined();
});

it("SHOULD paint a disabled Primary raised with a secondary label and no dimming", () => {
  setup({ disabled: true });
  expect(rootStyle().backgroundColor).toBe(lightTheme.colors.surfaceRaised);
  expect(StyleSheet.flatten(label().props.style).color).toBe(
    lightTheme.colors.textSecondary,
  );
  expect(rootStyle().opacity).toBeUndefined();
});

it("SHOULD paint a disabled Primary raised WHEN dark", () => {
  const restore = mockDarkTheme();
  setup({ disabled: true });
  expect(rootStyle().backgroundColor).toBe(colors.dark.surfaceRaised);
  restore();
});

it("SHOULD still dim a disabled Secondary", () => {
  setup({ disabled: true, variant: "Secondary" });
  expect(rootStyle().opacity).toBe(0.5);
});

it("SHOULD align an inline Ghost to the start of a column parent", () => {
  setup({ inline: true, variant: "Ghost" });
  expect(rootStyle().alignSelf).toBe("flex-start");
});

it("SHOULD forward numberOfLines to the label and merge the container style", () => {
  setup({ numberOfLines: 1, style: { flex: 1 } });
  expect(label().props.numberOfLines).toBe(1);
  expect(rootStyle().flex).toBe(1);
});

it("SHOULD NOT limit the label lines by default", () => {
  setup();
  expect(label().props.numberOfLines).toBeUndefined();
});

it("SHOULD render a trailing node inside the button WHEN given", () => {
  setup({ trailing: <RNText testID="trailing-chip">2</RNText> });

  expect(screen.getByTestId("trailing-chip")).toBeTruthy();
});

describe("request dialog buttons (spec 177)", () => {
  it("SHOULD paint Outline with the surface fill AND the line", () => {
    setup({ variant: "Outline" });
    expect(rootStyle()).toMatchObject({
      backgroundColor: lightTheme.colors.surface,
      borderColor: lightTheme.colors.border,
      borderWidth: 1,
    });
  });

  it("SHOULD be 48 px, radius 12, padding 24 (dialog) AND 20 on Outline", () => {
    setup({ size: "dialog" });
    expect(rootStyle()).toMatchObject({
      borderRadius: 12,
      height: 48,
      paddingHorizontal: 24,
    });
  });

  it("SHOULD use 20 of padding on the dialog Outline", () => {
    setup({ size: "dialog", variant: "Outline" });
    expect(rootStyle().paddingHorizontal).toBe(20);
  });

  it("SHOULD be 52 px with radius 14 (sheet)", () => {
    setup({ size: "sheet" });
    expect(rootStyle()).toMatchObject({
      borderRadius: lightTheme.sizes.borderRadius.md,
      height: 52,
    });
  });

  it("SHOULD set the label 14/800 on sm AND 15/800 elsewhere WHEN strong", () => {
    setup({ size: "sm", strong: true });
    expect(StyleSheet.flatten(label().props.style)).toMatchObject({
      fontSize: 14,
      fontWeight: "800",
    });
  });

  it("SHOULD set the label 15/800 on dialog WHEN strong", () => {
    setup({ size: "dialog", strong: true });
    expect(StyleSheet.flatten(label().props.style)).toMatchObject({
      fontSize: 15,
      fontWeight: "800",
    });
  });
});

it("SHOULD draw the slim buttons 40 px, radius 12, padding 14 AND 12 (spec 179)", () => {
  setup({ size: "slim", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 12,
    height: 40,
    paddingHorizontal: 14,
  });
  screen.unmount();
  setup({ size: "slimCompact", variant: "Outline" });
  expect(rootStyle()).toMatchObject({ height: 40, paddingHorizontal: 12 });
});

it("SHOULD draw the maintenance buttons 40 px, radius 10, padding 14 AND 12, 13/800 (spec 185)", () => {
  setup({ size: "mark", strong: true, variant: "Primary" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 40,
    paddingHorizontal: 14,
  });
  expect(StyleSheet.flatten(label().props.style)).toMatchObject({
    fontSize: 13,
    fontWeight: "800",
  });
  screen.unmount();
  setup({ size: "markCompact", variant: "Outline" });
  expect(rootStyle()).toMatchObject({
    borderRadius: 10,
    height: 40,
    paddingHorizontal: 12,
  });
});
