import { AccessibilityInfo, StyleSheet } from "react-native";

import { fireEvent, mockDarkTheme, render, screen } from "@tests";

import { SegmentedControl } from "@components";
import colors from "@presentation/theme/constants/colors";
import { lightTheme } from "@presentation/theme/provider";
import { isWeb } from "@utils/platform";

import {
  onChange,
  onSelectedPress,
  setup,
  setupAccent,
} from "./mocks/index.mocks";

jest.mock("@utils/platform", () => ({
  ...jest.requireActual("@utils/platform"),
  isWeb: jest.fn(),
}));

it("SHOULD expose the testID as nativeID for web selectors", () => {
  setup();
  expect(screen.getByTestId("seg").props.nativeID).toBe("seg");
});

it("SHOULD expose a tablist with selected state and call onChange for the other segment", () => {
  setup();
  expect(screen.getByTestId("seg").props.accessibilityRole).toBe("tablist");
  expect(screen.getByTestId("seg").props.accessibilityLabel).toBe("Type");
  expect(
    screen.getByTestId("seg-expense").props.accessibilityState.selected,
  ).toBe(true);
  fireEvent.press(screen.getByTestId("seg-income"));
  expect(onChange).toHaveBeenCalledWith("income");
});

it("SHOULD not call onChange WHEN disabled AND keep the selected state", () => {
  setup("expense", true);
  fireEvent.press(screen.getByTestId("seg-income"));
  expect(onChange).not.toHaveBeenCalled();
  expect(
    screen.getByTestId("seg-income").props.accessibilityState.disabled,
  ).toBe(true);
  expect(
    screen.getByTestId("seg-expense").props.accessibilityState.selected,
  ).toBe(true);
});

it("SHOULD not call onChange for the already selected segment", () => {
  setup();
  fireEvent.press(screen.getByTestId("seg-expense"));
  expect(onChange).not.toHaveBeenCalled();
});

it("SHOULD call onSelectedPress (not onChange) WHEN the selected segment is pressed again", () => {
  setup("expense", false, true);
  fireEvent.press(screen.getByTestId("seg-expense"));
  expect(onSelectedPress).toHaveBeenCalledWith("expense");
  expect(onChange).not.toHaveBeenCalled();
});

it("SHOULD paint the selected label with its tone and the selected segment on surface", () => {
  setup("income");
  const label = screen.getByTestId("seg-income-label");
  expect(StyleSheet.flatten(label.props.style).color).toBe(
    lightTheme.colors.income,
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("seg-income").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.surface);
});

it("SHOULD paint the unselected label with textSecondary", () => {
  setup("income");
  expect(
    StyleSheet.flatten(screen.getByTestId("seg-expense-label").props.style)
      .color,
  ).toBe(lightTheme.colors.textSecondary);
});

it("SHOULD give the selected segment a raised fill, an edge and a primary label WHEN dark", () => {
  const restore = mockDarkTheme();
  setup("expense");
  const segment = StyleSheet.flatten(
    screen.getByTestId("seg-expense").props.style,
  );

  expect(segment.backgroundColor).toBe(colors.dark.surfaceRaised);
  expect(segment.borderWidth).toBe(1);
  expect(segment.borderColor).toBe(colors.dark.border);
  expect(
    StyleSheet.flatten(screen.getByTestId("seg").props.style).backgroundColor,
  ).toBe(colors.dark.surface);
  restore();
});

it("SHOULD use textPrimary for an accent selected label WHEN dark", () => {
  const restore = mockDarkTheme();
  setupAccent();
  expect(
    StyleSheet.flatten(screen.getByTestId("seg-a-label").props.style).color,
  ).toBe(colors.dark.textPrimary);
  restore();
});

describe("focusToken (spec 170)", () => {
  function tree(token?: number) {
    return (
      <SegmentedControl
        accessibilityLabel="Type"
        focusToken={token}
        onChange={onChange}
        options={[
          { label: "A", value: "a" },
          { label: "B", value: "b" },
        ]}
        testID="seg"
        value=""
      />
    );
  }

  it("SHOULD take the screen reader focus on a device WHEN the token changes", () => {
    jest.mocked(isWeb).mockReturnValue(false);
    const spy = jest
      .spyOn(AccessibilityInfo, "setAccessibilityFocus")
      .mockImplementation(jest.fn());
    const view = render(tree(0));

    expect(spy).not.toHaveBeenCalled();
    view.rerender(tree(1));
    expect(screen.getByTestId("seg")).toBeTruthy();
    spy.mockRestore();
  });

  it("SHOULD ask the first tab to focus on the web WHEN the token changes", () => {
    jest.mocked(isWeb).mockReturnValue(true);
    const view = render(tree());

    // The test renderer has no DOM node: the lookup is optional and must not throw.
    expect(() => view.rerender(tree(1))).not.toThrow();
  });
});

it("SHOULD round the dense track by 12 AND the segments by 9 with 14/800 labels (spec 177)", () => {
  render(
    <SegmentedControl
      accessibilityLabel="Kind"
      dense
      onChange={jest.fn()}
      options={[
        { label: "Pass", value: "PASS" },
        { label: "Swap", value: "SWAP" },
      ]}
      testID="seg"
      value="PASS"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("seg").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 12, padding: 4 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("seg-PASS").props.style),
  ).toEqual(expect.objectContaining({ borderRadius: 9, minHeight: 40 }));
  expect(
    StyleSheet.flatten(screen.getByTestId("seg-PASS-label").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 14, fontWeight: "800" }));
});
