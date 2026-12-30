import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { parseColor } from "@components/IconTile/contrast";
import { lightTheme } from "@presentation/theme/provider";

import WeekGoalChip from "./index";

jest.mock("@components/IconTile/contrast", () => ({
  ...jest.requireActual("@components/IconTile/contrast"),
  parseColor: jest.fn(
    jest.requireActual("@components/IconTile/contrast").parseColor,
  ),
}));

it("SHOULD be a 28 px pill with the name, a 6 px bar AND the count", () => {
  render(
    <WeekGoalChip count="1/3" label="Gym" progress={1 / 3} testID="goal" />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("goal").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accentSoft,
      borderRadius: 14,
      height: 28,
      paddingHorizontal: 10,
    }),
  );
  expect(screen.getByText("Gym")).toBeTruthy();
  expect(screen.getByText("1/3")).toBeTruthy();
  expect(screen.getByLabelText("1/3").props.accessibilityValue.now).toBe(33);
});

it("SHOULD press WHEN it has a handler", () => {
  const onPress = jest.fn();
  render(
    <WeekGoalChip
      count="2/4"
      label="Walk"
      onPress={onPress}
      progress={0.5}
      testID="goal"
    />,
  );

  fireEvent.press(screen.getByTestId("goal"));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText("Walk, 2/4")).toBeTruthy();
});

it("SHOULD fall back to the border color WHEN the accent cannot be parsed", () => {
  jest.mocked(parseColor).mockReturnValueOnce(null as never);
  render(<WeekGoalChip count="1/3" label="Gym" progress={0.3} testID="goal" />);

  expect(
    StyleSheet.flatten(screen.getByTestId("goal").props.style).borderColor,
  ).toBe(lightTheme.colors.border);
});
