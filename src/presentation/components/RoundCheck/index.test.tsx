import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import RoundCheck from "./index";

describe("RoundCheck (spec 174)", () => {
  it("SHOULD be a button with the label AND call onPress", () => {
    const onPress = jest.fn();
    render(
      <RoundCheck
        accessibilityLabel="Mark Dishes as done"
        onPress={onPress}
        state="pending"
        testID="check"
      />,
    );

    fireEvent.press(screen.getByTestId("check"));

    expect(screen.getByLabelText("Mark Dishes as done")).toBeOnTheScreen();
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each(["done", "overdue", "pending", "skipped"] as const)(
    "SHOULD render the %s state",
    (state) => {
      render(
        <RoundCheck accessibilityLabel="Check" state={state} testID="check" />,
      );

      expect(screen.getByTestId("check")).toBeOnTheScreen();
    },
  );

  it("SHOULD NOT call onPress WHEN disabled", () => {
    const onPress = jest.fn();
    render(
      <RoundCheck
        accessibilityLabel="Check"
        disabled
        onPress={onPress}
        state="pending"
        testID="check"
      />,
    );

    fireEvent.press(screen.getByTestId("check"));

    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("RoundCheck decorative (spec 178)", () => {
  it("SHOULD draw only the circle at the given diameter, no button", () => {
    render(
      <RoundCheck
        accessibilityLabel="Check"
        decorative
        diameter={24}
        state="pending"
        testID="check"
      />,
    );

    expect(screen.queryByRole("button")).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId("check").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 12, height: 24, width: 24 }),
    );
  });
});
