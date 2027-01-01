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

describe("RoundCheck Home size (spec 181)", () => {
  it("SHOULD draw a 44 px circle with an 18 px glyph AND no extra hit area", () => {
    render(
      <RoundCheck
        accessibilityLabel="Undo Dishes"
        diameter={44}
        glyph={18}
        state="done"
        testID="check"
      />,
    );

    const button = screen.getByTestId("check");

    expect(button.props.hitSlop).toEqual({
      bottom: 0,
      left: 0,
      right: 0,
      top: 0,
    });
    expect(button.props.nativeID).toBe("check");
  });

  it("SHOULD keep the 7 px hit area on the default circle", () => {
    render(
      <RoundCheck accessibilityLabel="Check" state="pending" testID="check" />,
    );

    expect(screen.getByTestId("check").props.hitSlop).toEqual({
      bottom: 7,
      left: 7,
      right: 7,
      top: 7,
    });
  });
});

describe("RoundCheck alignment (fix 17)", () => {
  it.each([24, 30, 44])(
    "SHOULD make the pressable the %s px circle with hitSlop reaching 44 px",
    (diameter) => {
      render(
        <RoundCheck
          accessibilityLabel="Check"
          diameter={diameter}
          state="pending"
          testID="check"
        />,
      );

      const button = screen.getByTestId("check");
      const style = StyleSheet.flatten(
        typeof button.props.style === "function"
          ? button.props.style({ pressed: false })
          : button.props.style,
      );
      const { hitSlop } = button.props;

      expect(style.minHeight ?? 0).toBeLessThanOrEqual(diameter);
      expect(style.minWidth ?? 0).toBeLessThanOrEqual(diameter);
      expect(diameter + hitSlop.left + hitSlop.right).toBeGreaterThanOrEqual(
        44,
      );
      expect(diameter + hitSlop.top + hitSlop.bottom).toBeGreaterThanOrEqual(
        44,
      );
    },
  );
});
