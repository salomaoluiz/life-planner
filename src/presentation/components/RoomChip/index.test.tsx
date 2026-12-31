import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import RoomChip from "./index";

function rootStyle() {
  return StyleSheet.flatten(screen.getByTestId("chip").props.style);
}

function setup(props: Partial<React.ComponentProps<typeof RoomChip>> = {}) {
  const onPress = jest.fn();

  render(
    <RoomChip
      color="#C2410C"
      label="Kitchen"
      onPress={onPress}
      testID="chip"
      {...props}
    />,
  );

  return onPress;
}

it.each([
  ["filter", 36, 18, 14, 10],
  ["form", 38, 19, 12, 10],
  ["compact", 34, 17, 12, 9],
] as const)(
  "SHOULD draw the %s chip %s high with radius %s, padding %s and a %s px dot (spec 185)",
  (size, height, radius, padding, dot) => {
    setup({ size });

    expect(rootStyle()).toEqual(
      expect.objectContaining({
        borderRadius: radius,
        height,
        paddingHorizontal: padding,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("chip-dot").props.style),
    ).toEqual(
      expect.objectContaining({
        backgroundColor: "#C2410C",
        height: dot,
        width: dot,
      }),
    );
  },
);

it("SHOULD tint the selected filter chip with the accent AND keep a 1 px line", () => {
  setup({ selected: true });

  expect(rootStyle()).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.accentSoft,
      borderColor: lightTheme.colors.accent,
      borderWidth: 1,
    }),
  );
  expect(screen.getByTestId("chip").props.accessibilityState).toMatchObject({
    selected: true,
  });
});

it("SHOULD give the selected form chip a 2 px line", () => {
  setup({ selected: true, size: "form" });

  expect(rootStyle()).toEqual(
    expect.objectContaining({
      borderColor: lightTheme.colors.accent,
      borderWidth: 2,
    }),
  );
});

it("SHOULD label the chip with the room name AND set nativeID to the id", () => {
  setup();

  expect(screen.getByTestId("chip").props.accessibilityLabel).toBe("Kitchen");
  expect(screen.getByTestId("chip").props.nativeID).toBe("chip");
});

it("SHOULD report the press", () => {
  const onPress = setup();

  fireEvent.press(screen.getByTestId("chip"));

  expect(onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD draw the neutral dot WHEN there is no room color", () => {
  setup({ color: null });

  expect(
    StyleSheet.flatten(screen.getByTestId("chip-dot").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.textSecondary,
    }),
  );
});
