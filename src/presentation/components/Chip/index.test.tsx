import { StyleSheet } from "react-native";

import { fireEvent, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { defaultProps, setup } from "./mocks/index.mocks";

function chip() {
  return screen.getByTestId("chip");
}
function style() {
  return StyleSheet.flatten(chip().props.style);
}

it("SHOULD be a 36 px pill that reaches 44 px with hitSlop and calls onPress", () => {
  setup();
  fireEvent.press(chip());
  expect(defaultProps.onPress).toHaveBeenCalledTimes(1);
  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: lightTheme.sizes.borderRadius.full,
      height: 36,
    }),
  );
  expect(chip().props.hitSlop).toEqual({ bottom: 4, top: 4 });
});

it("SHOULD use surface and border WHEN not selected", () => {
  setup();
  expect(style().backgroundColor).toBe(lightTheme.colors.surface);
  expect(style().borderColor).toBe(lightTheme.colors.border);
  expect(chip().props.accessibilityState.selected).toBe(false);
});

it("SHOULD use accentSoft and accent border WHEN selected", () => {
  setup({ selected: true });
  expect(style().backgroundColor).toBe(lightTheme.colors.accentSoft);
  expect(style().borderColor).toBe(lightTheme.colors.accent);
  expect(chip().props.accessibilityState.selected).toBe(true);
});

it("SHOULD render color dot, icon and count WHEN given", () => {
  setup({ colorDot: "#336699", count: 3, icon: "tag" });
  expect(screen.getByTestId("chip-dot")).toBeTruthy();
  expect(screen.getByTestId("chip-icon")).toBeTruthy();
  expect(screen.getByTestId("chip-count").props.children).toBe("3");
});

it("SHOULD show a plus icon WHEN variant is add", () => {
  setup({ variant: "add" });
  expect(screen.getByTestId("chip-icon")).toBeTruthy();
});

it("SHOULD render a zero count", () => {
  setup({ count: 0 });
  expect(screen.getByTestId("chip-count").props.children).toBe("0");
});

it("SHOULD fill the selected chip with the accent when solid (spec 175)", () => {
  setup({ selected: true, solid: true });

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accent,
      borderColor: lightTheme.colors.accent,
    }),
  );
});

it("SHOULD be 40 px high when tall AND draw a dashed border when dashed (spec 175)", () => {
  setup({ dashed: true, tall: true });

  expect(style()).toEqual(
    expect.objectContaining({ borderStyle: "dashed", height: 40 }),
  );
});

it("SHOULD be 32 px high when small (spec 176)", () => {
  setup({ small: true });

  expect(style()).toEqual(expect.objectContaining({ height: 32 }));
});

describe("person variant (spec 177)", () => {
  it("SHOULD be a 44 px pill with the avatar, padding 0 16 0 8", () => {
    setup({ avatarName: "Ana", label: "Ana", variant: "person" });
    expect(style()).toEqual(
      expect.objectContaining({
        borderRadius: lightTheme.sizes.borderRadius.full,
        borderWidth: 1,
        height: 44,
        paddingEnd: 16,
        paddingStart: 8,
      }),
    );
    expect(screen.getByTestId("chip-avatar")).toBeTruthy();
  });

  it("SHOULD have a 2 px accent border WHEN selected", () => {
    setup({ selected: true, variant: "person" });
    expect(style()).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.accentSoft,
        borderColor: lightTheme.colors.accent,
        borderWidth: 2,
      }),
    );
  });

  it("SHOULD be drawn at 45% WHEN disabled AND not call onPress", () => {
    setup({ disabled: true, variant: "person" });
    expect(style().opacity).toBe(0.45);
    fireEvent.press(chip());
    expect(defaultProps.onPress).not.toHaveBeenCalled();
  });
});

it("SHOULD fill the selected ink chip with the text color AND keep the line on the others (spec 178)", () => {
  setup({ selected: true, variant: "ink" });
  expect(style().backgroundColor).toBe(lightTheme.colors.textPrimary);
  expect(style().borderColor).toBe(lightTheme.colors.textPrimary);
  expect(style().paddingHorizontal).toBe(14);
  expect(StyleSheet.flatten(screen.getByText("Food").props.style)).toEqual(
    expect.objectContaining({ color: lightTheme.colors.surface, fontSize: 13 }),
  );
});

it("SHOULD draw an unselected ink chip with the surface AND the border", () => {
  setup({ variant: "ink" });
  expect(style().backgroundColor).toBe(lightTheme.colors.surface);
  expect(style().borderColor).toBe(lightTheme.colors.border);
});

it("SHOULD shrink the ink chip to 32 px, padding 12 AND 12 px text when small", () => {
  setup({ small: true, variant: "ink" });
  expect(style()).toEqual(
    expect.objectContaining({ height: 32, paddingHorizontal: 12 }),
  );
  expect(
    StyleSheet.flatten(screen.getByText("Food").props.style).fontSize,
  ).toBe(12);
});

it("SHOULD draw a trailing icon after the label (spec 178)", () => {
  setup({ trailingIcon: "chevron-down" });
  expect(screen.getByTestId("chip-trailing")).toBeTruthy();
});

it("SHOULD keep the unselected ink label at 800 WHEN strong (spec 182)", () => {
  setup({ strong: true, variant: "ink" });
  expect(
    StyleSheet.flatten(screen.getByText("Food").props.style).fontWeight,
  ).toBe("800");
});
