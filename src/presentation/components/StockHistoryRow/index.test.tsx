import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import StockHistoryRow from "./index";

const props = {
  meta: "Consumption · today 07:42",
  quantity: "−200 g",
  sign: "−" as const,
  testID: "row",
  title: "Routine: Give food, done by Ana",
  tone: "routine" as const,
};

it("SHOULD draw the sign tile 36x36 with radius 10 on the routine tint (spec 186)", () => {
  render(<StockHistoryRow {...props} />);

  expect(screen.getByText("−")).toBeOnTheScreen();
  expect(screen.getByTestId("row").props.nativeID).toBe("row");
  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({
      borderTopColor: "#EEF0F3",
      borderTopWidth: 1,
      gap: 14,
      paddingVertical: 12,
    }),
  );
  expect(screen.getByText("Routine: Give food, done by Ana")).toBeOnTheScreen();
  expect(screen.getByText("Consumption · today 07:42")).toBeOnTheScreen();
  expect(screen.getByText("−200 g")).toBeOnTheScreen();
});

it("SHOULD show the action only WHEN it has one AND call it", () => {
  const onAction = jest.fn();
  const { rerender } = render(<StockHistoryRow {...props} />);

  expect(screen.queryByText("Open task")).toBeNull();

  rerender(
    <StockHistoryRow
      {...props}
      actionLabel="Open task"
      actionTestID="open"
      onAction={onAction}
    />,
  );
  fireEvent.press(screen.getByTestId("open"));

  expect(onAction).toHaveBeenCalledTimes(1);
});

it.each([
  ["entry", "#E5F6EA"],
  ["adjust", "#EEF0F3"],
  ["routine", "#F1EAFE"],
] as const)("SHOULD tint the %s tile with %s", (tone, color) => {
  render(<StockHistoryRow {...props} tone={tone} />);

  expect(
    StyleSheet.flatten(screen.getByTestId("row-tile").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: color,
      borderRadius: 10,
      height: 36,
      width: 36,
    }),
  );
});
