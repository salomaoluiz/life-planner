import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import SwitchCard from "./index";

function setup(props: Partial<React.ComponentProps<typeof SwitchCard>> = {}) {
  const onToggle = jest.fn();

  render(
    <SwitchCard
      body="Counts from the last time"
      onToggle={onToggle}
      testID="card"
      title="Count from the last time done"
      value={false}
      {...props}
    />,
  );

  return onToggle;
}

it("SHOULD draw the 52x30 switch with a 24 px knob at 3 (off) AND 25 (on) (spec 185)", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("card").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.border,
      borderRadius: 15,
      height: 30,
      width: 52,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("card-knob").props.style),
  ).toEqual(expect.objectContaining({ height: 24, left: 3, width: 24 }));
});

it("SHOULD move the knob AND fill the track with the accent WHEN on", () => {
  setup({ value: true });

  expect(
    StyleSheet.flatten(screen.getByTestId("card").props.style).backgroundColor,
  ).toBe(lightTheme.colors.accent);
  expect(
    StyleSheet.flatten(screen.getByTestId("card-knob").props.style).left,
  ).toBe(25);
});

it("SHOULD draw the card with radius 16 AND padding 18, radius 14 AND padding 14 when compact", () => {
  const { rerender } = render(
    <SwitchCard onToggle={jest.fn()} testID="card" title="T" value={false} />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("card-card").props.style),
  ).toEqual(
    expect.objectContaining({ borderRadius: 16, gap: 14, padding: 18 }),
  );

  rerender(
    <SwitchCard
      compact
      onToggle={jest.fn()}
      testID="card"
      title="T"
      value={false}
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("card-card").props.style),
  ).toEqual(
    expect.objectContaining({ borderRadius: 14, gap: 12, padding: 14 }),
  );
});

it("SHOULD be a switch labelled by the title with nativeID = testID AND toggle on press", () => {
  const onToggle = setup();
  const control = screen.getByTestId("card");

  expect(control.props.accessibilityRole).toBe("switch");
  expect(control.props.accessibilityLabel).toBe(
    "Count from the last time done",
  );
  expect(control.props.nativeID).toBe("card");

  fireEvent.press(control);

  expect(onToggle).toHaveBeenCalledWith(true);
});

it("SHOULD say why the switch is disabled AND not toggle", () => {
  const onToggle = setup({
    disabled: true,
    disabledReason: "Only for repeats every N days",
  });

  expect(screen.getByText("Only for repeats every N days")).toBeTruthy();

  fireEvent.press(screen.getByTestId("card"));

  expect(onToggle).not.toHaveBeenCalled();
});
