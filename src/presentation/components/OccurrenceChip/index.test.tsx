import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import OccurrenceChip, { OccurrenceChipProps } from "./index";

const onPress = jest.fn();

function setup(props: Partial<OccurrenceChipProps> = {}) {
  render(
    <OccurrenceChip
      accessibilityLabel="Dishes, pending, You, Wed 23"
      label="Dishes"
      onPress={onPress}
      state="pending"
      testID="chip"
      {...props}
    />,
  );
}

function style() {
  return StyleSheet.flatten(screen.getByTestId("chip").props.style);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD be a 48 px min, radius 10 chip that presses AND says task, state, person and date", () => {
  setup();

  expect(style()).toEqual(
    expect.objectContaining({
      borderRadius: lightTheme.sizes.borderRadius.sm,
      gap: 7,
      minHeight: 48,
      paddingHorizontal: 8,
      paddingVertical: 6,
      width: "100%",
    }),
  );
  expect(screen.getByLabelText("Dishes, pending, You, Wed 23")).toBeTruthy();
  fireEvent.press(screen.getByTestId("chip"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD clamp the name to two lines at 12/800", () => {
  setup({ label: "A very long task name that wraps" });

  const text = screen.getByText("A very long task name that wraps");

  expect(text.props.numberOfLines).toBe(2);
  expect(StyleSheet.flatten(text.props.style)).toEqual(
    expect.objectContaining({ fontSize: 12, lineHeight: 16 }),
  );
});

it.each([
  ["done", lightTheme.colors.incomeSoft, undefined],
  ["skipped", lightTheme.colors.surfaceRaised, undefined],
  ["overdue", lightTheme.colors.expenseSoft, undefined],
  ["pending", lightTheme.colors.surface, lightTheme.colors.border],
] as const)("SHOULD paint %s with its tokens", (state, background, border) => {
  setup({ state });

  expect(style().backgroundColor).toBe(background);
  expect(style().borderColor).toBe(border);
  expect(style().borderStyle).toBe("solid");
  expect(screen.getByTestId("chip-icon")).toBeTruthy();
});

it("SHOULD draw the Not done look with a dashed border", () => {
  setup({ label: "Not done · Dishes", state: "muted" });

  expect(style().borderStyle).toBe("dashed");
  expect(style().borderWidth).toBe(1);
  expect(style().backgroundColor).toBe(lightTheme.colors.surfaceRaised);
});

it("SHOULD draw the accent ring only WHEN selected", () => {
  setup();
  expect(screen.queryByTestId("chip-ring")).toBeNull();
  screen.unmount();

  setup({ selected: true });
  expect(
    StyleSheet.flatten(screen.getByTestId("chip-ring").props.style),
  ).toEqual(
    expect.objectContaining({
      borderColor: lightTheme.colors.accent,
      borderWidth: 2,
    }),
  );
});
