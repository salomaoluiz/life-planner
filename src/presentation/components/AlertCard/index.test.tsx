import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import AlertCard, { AlertCardProps } from "./index";

const onWeek = jest.fn();
const onTask = jest.fn();

function entries(): AlertCardProps["entries"] {
  return [
    {
      actions: [
        { label: "See in Week", onPress: onWeek, testID: "week" },
        { label: "Open task", onPress: onTask, testID: "task" },
      ],
      key: "a",
      line: "Sam did not do the last 3 times",
      name: "Sam",
      sub: "Trash · Missed on Wed 16",
      testID: "entry",
    },
  ];
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD draw the wide card: radius 18, title, buttons AND the footnote", () => {
  render(
    <AlertCard
      entries={entries()}
      footnote="Shows after 3 misses"
      testID="alert"
      title="The turn is not being done"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("alert").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.warningSoft,
      borderRadius: 18,
      paddingHorizontal: 18,
      paddingVertical: 16,
    }),
  );
  expect(screen.getByText("The turn is not being done")).toBeTruthy();
  expect(screen.getByText("Shows after 3 misses")).toBeTruthy();
  fireEvent.press(screen.getByTestId("week"));
  fireEvent.press(screen.getByTestId("task"));
  expect(onWeek).toHaveBeenCalledTimes(1);
  expect(onTask).toHaveBeenCalledTimes(1);
});

it("SHOULD draw the phone card: radius 16, no title, no footnote AND the actions as links", () => {
  render(
    <AlertCard
      compact
      entries={entries()}
      footnote="Shows after 3 misses"
      testID="alert"
      title="The turn is not being done"
    />,
  );

  expect(StyleSheet.flatten(screen.getByTestId("alert").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(screen.queryByText("The turn is not being done")).toBeNull();
  expect(screen.queryByText("Shows after 3 misses")).toBeNull();
  fireEvent.press(screen.getByTestId("week"));
  expect(onWeek).toHaveBeenCalledTimes(1);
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

it("SHOULD fall back to the border color WHEN the warning color is not a hex value", () => {
  const restore = mockUnparseable("warning");

  render(<AlertCard entries={entries()} testID="alert" />);

  expect(StyleSheet.flatten(screen.getByTestId("alert").props.style)).toEqual(
    expect.objectContaining({ borderColor: lightTheme.colors.border }),
  );
  restore();
});
