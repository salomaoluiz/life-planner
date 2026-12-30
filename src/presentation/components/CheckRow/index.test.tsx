import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import CheckRow from "./index";

const onChange = jest.fn();

beforeEach(() => jest.clearAllMocks());

it("SHOULD draw the wide row: radius 14, 60 px, date over state, AND toggle", () => {
  render(
    <CheckRow
      checked
      onChange={onChange}
      sub="Missed"
      testID="row"
      title="Mon 21"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      gap: 12,
      minHeight: 60,
      paddingHorizontal: 14,
      paddingVertical: 10,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("row-box").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accent,
      height: 20,
      width: 20,
    }),
  );
  expect(screen.getByText("Mon 21")).toBeTruthy();
  expect(screen.getByText("Missed")).toBeTruthy();

  fireEvent.press(screen.getByTestId("row"));

  expect(onChange).toHaveBeenCalledTimes(1);
});

it("SHOULD draw the phone row: radius 12, 52 px, one line", () => {
  render(
    <CheckRow
      checked={false}
      compact
      onChange={onChange}
      sub="Missed"
      testID="row"
      title="Mon 21"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 12, minHeight: 52 }),
  );
  expect(screen.getByText("Mon 21 · Missed")).toBeTruthy();
});
