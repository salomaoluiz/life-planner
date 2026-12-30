import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import ChoiceTile from "./index";

function style(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

const onPress = jest.fn();

beforeEach(() => jest.clearAllMocks());

it("SHOULD be the option tile: min-height 52, radius 12, 1 px line, radio dot 20 AND press", () => {
  render(
    <ChoiceTile
      onPress={onPress}
      selected={false}
      subtitle="Fri 25 · morning"
      testID="tile"
      title="Water plants"
      trailing="weight 3"
    />,
  );

  expect(style("tile")).toEqual(
    expect.objectContaining({
      borderColor: lightTheme.colors.border,
      borderRadius: 12,
      borderWidth: 1,
      gap: 10,
      minHeight: 52,
    }),
  );
  expect(style("tile-dot")).toEqual(
    expect.objectContaining({
      borderRadius: 10,
      borderWidth: 2,
      height: 20,
      width: 20,
    }),
  );
  expect(style("tile-title")).toEqual(
    expect.objectContaining({ fontSize: 14, fontWeight: "800" }),
  );
  expect(style("tile-subtitle")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "700" }),
  );
  expect(style("tile-trailing")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "800" }),
  );
  fireEvent.press(screen.getByTestId("tile"));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("tile").props.accessibilityLabel).toBe(
    "Water plants, Fri 25 · morning",
  );
});

it("SHOULD have a 2 px accent border, the soft fill AND a filled dot WHEN selected", () => {
  render(<ChoiceTile onPress={onPress} selected testID="tile" title="Water" />);

  expect(style("tile")).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accentSoft,
      borderColor: lightTheme.colors.accent,
      borderWidth: 2,
    }),
  );
  expect(style("tile-dot").backgroundColor).toBe(lightTheme.colors.accent);
  expect(screen.getByTestId("tile").props.accessibilityState.selected).toBe(
    true,
  );
});

it("SHOULD be the member tile: min-height 56, radius 14, gap 12, a leading node AND a tag", () => {
  render(
    <ChoiceTile
      leading={<></>}
      onPress={onPress}
      selected={false}
      testID="tile"
      title="Pedro"
      trailingTag="Now"
      variant="member"
    />,
  );

  expect(style("tile")).toEqual(
    expect.objectContaining({ borderRadius: 14, gap: 12, minHeight: 56 }),
  );
  expect(screen.queryByTestId("tile-dot")).toBeNull();
  expect(screen.getByTestId("tile-tag-label").props.children).toBe("Now");
});
