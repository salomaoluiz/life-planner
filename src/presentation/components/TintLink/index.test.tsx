import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import TintLink from "./index";

function root() {
  return StyleSheet.flatten(screen.getByTestId("line").props.style);
}

describe("TintLink (spec 181)", () => {
  it("SHOULD draw the 52 px web row with a dot AND a trailing count, and be pressable", () => {
    const onPress = jest.fn();
    render(
      <TintLink
        label="Gym"
        leading={{ kind: "dot", tint: "#C2410C" }}
        onPress={onPress}
        testID="line"
        tone="neutral"
        trailing="2 of 3"
      />,
    );

    fireEvent.press(screen.getByTestId("line"));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(root()).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.background,
        borderRadius: 14,
        minHeight: 52,
        paddingHorizontal: 14,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("line-dot").props.style),
    ).toEqual(expect.objectContaining({ borderRadius: 5, height: 10 }));
    expect(screen.getByTestId("line").props.nativeID).toBe("line");
    expect(screen.getByLabelText("Gym 2 of 3")).toBeOnTheScreen();
    expect(screen.getByText("2 of 3")).toBeOnTheScreen();
  });

  it("SHOULD draw the 48 px phone row with the warning tone AND a chevron", () => {
    render(
      <TintLink
        chevron
        compact
        label="2 overdue"
        leading={{ kind: "icon", name: "clock-outline" }}
        onPress={jest.fn()}
        testID="line"
        tone="warning"
      />,
    );

    expect(root()).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.warningSoft,
        borderRadius: 12,
        minHeight: 48,
        paddingHorizontal: 12,
      }),
    );
  });

  it("SHOULD paint the accent tone", () => {
    render(
      <TintLink
        label="1 request"
        onPress={jest.fn()}
        testID="line"
        tone="accent"
      />,
    );

    expect(root().backgroundColor).toBe(lightTheme.colors.accentSoft);
  });
});
