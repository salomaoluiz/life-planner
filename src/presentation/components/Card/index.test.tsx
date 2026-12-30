import { StyleSheet, Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { Card } from "@components";
import { lightTheme } from "@presentation/theme/provider";

it("SHOULD render children on a bordered surface with radius lg and no shadow", () => {
  render(
    <Card testID="card">
      <Text>child</Text>
    </Card>,
  );
  const style = StyleSheet.flatten(screen.getByTestId("card").props.style);

  expect(screen.getByText("child")).toBeTruthy();
  expect(style).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.surface,
      borderColor: lightTheme.colors.border,
      borderRadius: lightTheme.sizes.borderRadius.lg,
      borderWidth: 1,
      padding: lightTheme.sizes.spacing.md,
    }),
  );
  expect(style.shadowColor).toBeUndefined();
  expect(style.elevation).toBeUndefined();
});

it.each([
  ["sm", "sm"],
  ["md", "md"],
  ["lg", "lg"],
] as const)("SHOULD pad %s", (padding, token) => {
  render(
    <Card padding={padding} testID="card">
      <Text>x</Text>
    </Card>,
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).padding,
  ).toBe(lightTheme.sizes.spacing[token]);
});

it("SHOULD dash the border WHEN variant is dashed", () => {
  render(
    <Card testID="card" variant="dashed">
      <Text>x</Text>
    </Card>,
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).borderStyle,
  ).toBe("dashed");
});

it("SHOULD become a button WHEN onPress is given", () => {
  const onPress = jest.fn();

  render(
    <Card accessibilityLabel="Open" onPress={onPress} testID="card">
      <Text>x</Text>
    </Card>,
  );
  fireEvent.press(screen.getByTestId("card"));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("card").props.accessibilityRole).toBe("button");
});

it("SHOULD still accept the legacy customStyles", () => {
  render(
    <Card customStyles={{ marginTop: 7 }} testID="card">
      <Text>x</Text>
    </Card>,
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).marginTop,
  ).toBe(7);
});

it("SHOULD stretch to the parent height WHEN fill", () => {
  render(
    <Card fill testID="card">
      <Text>child</Text>
    </Card>,
  );

  expect(StyleSheet.flatten(screen.getByTestId("card").props.style).flex).toBe(
    1,
  );
});

it("SHOULD NOT flex WHEN fill is not set", () => {
  render(
    <Card testID="card">
      <Text>child</Text>
    </Card>,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).flex,
  ).toBeUndefined();
});

it("SHOULD hand the padding to its children WHEN padding is none (spec 130)", () => {
  render(
    <Card padding="none" testID="card">
      <Text>x</Text>
    </Card>,
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).padding,
  ).toBe(0);
});

it("SHOULD paint a lighter surface with no visible border WHEN variant is raised (spec 130)", () => {
  render(
    <Card testID="card" variant="raised">
      <Text>x</Text>
    </Card>,
  );
  const style = StyleSheet.flatten(screen.getByTestId("card").props.style);

  expect(style.backgroundColor).toBe(lightTheme.colors.surfaceRaised);
  expect(style.borderColor).toBe("transparent");
});

it("SHOULD paint the accent border WHEN accent (spec 131) AND keep it transparent for a raised card", () => {
  render(
    <>
      <Card accent testID="accent">
        <Text>x</Text>
      </Card>
      <Card accent testID="raised" variant="raised">
        <Text>x</Text>
      </Card>
    </>,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("accent").props.style).borderColor,
  ).toBe(lightTheme.colors.accent);
  expect(
    StyleSheet.flatten(screen.getByTestId("raised").props.style).borderColor,
  ).toBe("transparent");
});

it.each([
  ["income", "incomeSoft", "income"],
  ["warning", "warningSoft", "warning"],
] as const)(
  "SHOULD paint the %s tint on the fill and the border (spec 170)",
  (tone, fill, border) => {
    render(
      <Card testID="card" tone={tone}>
        <Text>child</Text>
      </Card>,
    );
    const style = StyleSheet.flatten(screen.getByTestId("card").props.style);

    expect(style.backgroundColor).toBe(lightTheme.colors[fill]);
    expect(style.borderColor).toBe(lightTheme.colors[border]);
  },
);

it("SHOULD round the corners by the large token OR by cornerRadius (spec 176)", () => {
  const { rerender } = render(
    <Card testID="card">
      <Text>x</Text>
    </Card>,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).borderRadius,
  ).toBe(20);

  rerender(
    <Card cornerRadius={18} testID="card">
      <Text>x</Text>
    </Card>,
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).borderRadius,
  ).toBe(18);
});

it("SHOULD paint the soft accent with a line WHEN tone is accent, AND mark a pressable card selected (spec 176)", () => {
  render(
    <Card onPress={jest.fn()} selected testID="card" tone="accent">
      <Text>x</Text>
    </Card>,
  );
  const style = StyleSheet.flatten(screen.getByTestId("card").props.style);

  expect(style.backgroundColor).toBe(lightTheme.colors.accentSoft);
  expect(style.borderColor).toBe(lightTheme.colors.focusRing);
  expect(screen.getByTestId("card").props.accessibilityState).toMatchObject({
    selected: true,
  });
});

it("SHOULD draw a soft accent border of a given width (spec 178)", () => {
  render(
    <Card borderWidth={2} softAccent testID="card">
      <Text>x</Text>
    </Card>,
  );

  const style = StyleSheet.flatten(screen.getByTestId("card").props.style);

  expect(style.borderWidth).toBe(2);
  expect(style.borderColor).toMatch(/^rgba\(79,91,213,0\.3\)$/);
});
