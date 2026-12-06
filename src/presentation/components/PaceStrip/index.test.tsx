import { fireEvent, render, screen } from "@testing-library/react-native";

import PaceStrip, { PaceBarItem } from "./index";

function bar(key: string, extra: Partial<PaceBarItem> = {}): PaceBarItem {
  return {
    accessibilityLabel: `label ${key}`,
    dayLabel: key,
    heightPct: 40,
    isFuture: false,
    isToday: false,
    key,
    testID: `bar.${key}`,
    tone: "accent",
    ...extra,
  };
}

it("SHOULD press a past day AND not a future one", () => {
  const onSelect = jest.fn();

  render(
    <PaceStrip
      bars={[bar("12"), bar("13", { isFuture: true })]}
      line
      onSelect={onSelect}
    />,
  );
  fireEvent.press(screen.getByTestId("bar.12"));
  fireEvent.press(screen.getByTestId("bar.13"));

  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(onSelect).toHaveBeenCalledWith("12");
});

it("SHOULD expose the label of each bar AND the day numbers", () => {
  render(<PaceStrip bars={[bar("12"), bar("13", { isToday: true })]} />);

  expect(screen.getByLabelText("label 12")).toBeOnTheScreen();
  expect(screen.getByText("13")).toBeOnTheScreen();
});

it("SHOULD not be pressable nor show day numbers WHEN compact", () => {
  const onSelect = jest.fn();

  render(<PaceStrip bars={[bar("12")]} compact onSelect={onSelect} />);
  fireEvent.press(screen.getByTestId("bar.12"));

  expect(onSelect).not.toHaveBeenCalled();
  expect(screen.queryByText("12")).toBeNull();
});
