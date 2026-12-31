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

it("SHOULD draw the missed look: dashed 1.5 px border, page fill, cross icon AND the sub-label", () => {
  setup({ label: "Dishes", state: "missed", subLabel: "Missed" });

  expect(style().borderStyle).toBe("dashed");
  expect(style().borderWidth).toBe(1.5);
  expect(style().backgroundColor).toBe(lightTheme.colors.background);
  expect(screen.getByTestId("chip-icon")).toBeTruthy();
  const sub = screen.getByText("Missed");

  expect(StyleSheet.flatten(sub.props.style)).toEqual(
    expect.objectContaining({ fontSize: 11, lineHeight: 14 }),
  );
});

it("SHOULD NOT draw a sub-label WHEN none is given", () => {
  setup({ state: "missed" });

  expect(screen.queryByText("Missed")).toBeNull();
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

it("SHOULD fall back to the border color for the missed look WHEN the secondary text color is not a hex value", () => {
  const restore = mockUnparseable("textSecondary");

  setup({ state: "missed" });

  expect(style()).toEqual(
    expect.objectContaining({ borderColor: lightTheme.colors.border }),
  );
  restore();
});

it("SHOULD draw a 6 px dot of the room color before the name ONLY WHEN a dot color is given (spec 185)", () => {
  setup();
  expect(screen.queryByTestId("chip-room")).toBeNull();
  screen.unmount();
  setup({ dotColor: "#C2410C" });

  expect(
    StyleSheet.flatten(screen.getByTestId("chip-room").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: "#C2410C",
      borderRadius: 3,
      height: 6,
      width: 6,
    }),
  );
  expect(screen.getByText("Dishes")).toBeTruthy();
});
