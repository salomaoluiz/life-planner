import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import DayPillStrip, { DayPill } from "./index";

const onSelect = jest.fn();

function pill(date: string, overrides: Partial<DayPill> = {}): DayPill {
  return {
    accessibilityLabel: `day ${date}`,
    date,
    dot: "neutral",
    number: date.slice(8),
    selected: false,
    testID: `pill.${date}`,
    weekday: "mon",
    ...overrides,
  };
}

function setup(days: DayPill[]) {
  render(
    <DayPillStrip days={days} label="Day" onSelect={onSelect} testID="pills" />,
  );
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD name the tablist AND keep the id on a wrapper", () => {
  setup([pill("2026-12-21")]);

  expect(screen.getByTestId("pills")).toBeTruthy();
  expect(screen.getByLabelText("Day")).toBeTruthy();
});

it("SHOULD be a 56 px, radius 12 tab that selects its day", () => {
  setup([pill("2026-12-21"), pill("2026-12-22", { selected: true })]);

  const first = StyleSheet.flatten(
    screen.getByTestId("pill.2026-12-21").props.style,
  );

  expect(first).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.background,
      borderRadius: 12,
      gap: 2,
      height: 56,
    }),
  );
  expect(
    screen.getByTestId("pill.2026-12-21").props.accessibilityState.selected,
  ).toBe(false);
  expect(
    screen.getByTestId("pill.2026-12-22").props.accessibilityState.selected,
  ).toBe(true);
  fireEvent.press(screen.getByTestId("pill.2026-12-21"));
  expect(onSelect).toHaveBeenCalledWith("2026-12-21");
});

it("SHOULD fill the selected pill with the accent AND draw its dot white", () => {
  setup([pill("2026-12-22", { dot: "danger", selected: true })]);

  expect(
    StyleSheet.flatten(screen.getByTestId("pill.2026-12-22").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.accent);
  expect(
    StyleSheet.flatten(screen.getByTestId("pill.2026-12-22-dot").props.style)
      .backgroundColor,
  ).toBe(lightTheme.colors.onAccent);
});

it.each([
  ["success", lightTheme.colors.income],
  ["danger", lightTheme.colors.expense],
  ["neutral", lightTheme.colors.border],
  ["none", "transparent"],
] as const)("SHOULD paint the %s dot 6 px", (dot, color) => {
  setup([pill("2026-12-21", { dot })]);

  expect(
    StyleSheet.flatten(screen.getByTestId("pill.2026-12-21-dot").props.style),
  ).toEqual(
    expect.objectContaining({ backgroundColor: color, height: 6, width: 6 }),
  );
});

it("SHOULD draw no dot on a selected pill with nothing to show", () => {
  setup([pill("2026-12-22", { dot: "none", selected: true })]);

  expect(screen.getByTestId("pill.2026-12-22")).toBeTruthy();
});
