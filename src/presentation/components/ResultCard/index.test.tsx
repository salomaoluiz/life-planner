import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import ResultCard from "./index";

function style(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

const onAction = jest.fn();

beforeEach(() => jest.clearAllMocks());

it("SHOULD be the success card: soft income fill, radius 14, 14/800 text AND a 44 px Undo", () => {
  render(
    <ResultCard
      actionLabel="Undo"
      message="It's yours now"
      onAction={onAction}
      testID="result"
      tone="success"
    />,
  );

  expect(style("result")).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.incomeSoft,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(style("result-message")).toEqual(
    expect.objectContaining({
      color: lightTheme.colors.income,
      fontSize: 14,
      fontWeight: "800",
    }),
  );
  expect(style("result-action").height).toBe(44);
  fireEvent.press(screen.getByTestId("result-action"));
  expect(onAction).toHaveBeenCalledTimes(1);
});

it("SHOULD be the neutral card: page fill, 14/700 secondary text AND an accent Back", () => {
  render(
    <ResultCard
      actionLabel="Back"
      message="You refused"
      onAction={onAction}
      testID="result"
      tone="neutral"
    />,
  );

  expect(style("result").backgroundColor).toBe(lightTheme.colors.background);
  expect(style("result-message")).toEqual(
    expect.objectContaining({
      color: lightTheme.colors.textSecondary,
      fontWeight: "700",
    }),
  );
});
