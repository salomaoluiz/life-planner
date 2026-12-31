import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import PillSwitch from "./index";

function setup(props: Partial<React.ComponentProps<typeof PillSwitch>> = {}) {
  const onChange = jest.fn();

  render(
    <PillSwitch
      accessibilityLabel="Period"
      onChange={onChange}
      options={[
        { label: "Week", testID: "kind-WEEK", value: "WEEK" },
        { label: "Month", testID: "kind-MONTH", value: "MONTH" },
      ]}
      testID="kinds"
      value="WEEK"
      {...props}
    />,
  );

  return onChange;
}

it("SHOULD draw the track radius 12 with padding 4 AND the options 36 high with radius 9 (spec 183)", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("kinds").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.surfaceRaised,
      borderRadius: 12,
      padding: 4,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("kind-WEEK").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.surface,
      borderRadius: 9,
      height: 36,
      paddingHorizontal: 18,
    }),
  );
});

it("SHOULD mark the chosen option selected AND report the other one on press", () => {
  const onChange = setup();

  expect(
    screen.getByTestId("kind-WEEK").props.accessibilityState,
  ).toMatchObject({ selected: true });
  expect(
    screen.getByTestId("kind-MONTH").props.accessibilityState,
  ).toMatchObject({ selected: false });

  fireEvent.press(screen.getByTestId("kind-MONTH"));

  expect(onChange).toHaveBeenCalledWith("MONTH");
});

it("SHOULD share the width WHEN stretched", () => {
  setup({ stretch: true });

  expect(
    StyleSheet.flatten(screen.getByTestId("kind-MONTH").props.style),
  ).toEqual(expect.objectContaining({ flex: 1 }));
});
