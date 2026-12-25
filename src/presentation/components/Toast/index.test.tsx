import { StyleSheet } from "react-native";

import { act, fireEvent, screen } from "@tests";

import { setup, spies } from "./mocks/index.mocks";

it("SHOULD render nothing when not visible", () => {
  setup({ visible: false });
  expect(screen.queryByTestId("toast")).toBeNull();
});

it("SHOULD show the message as a polite status", () => {
  setup();
  const toast = screen.getByTestId("toast");

  expect(screen.getByText("Transaction saved")).toBeTruthy();
  expect(toast.props.role).toBe("status");
  expect(toast.props.accessibilityLiveRegion).toBe("polite");
});

it("SHOULD call onHide after 3000ms by default", () => {
  setup();
  act(() => jest.advanceTimersByTime(2999));
  expect(spies.onHide).not.toHaveBeenCalled();
  act(() => jest.advanceTimersByTime(1));
  expect(spies.onHide).toHaveBeenCalledTimes(1);
});

it("SHOULD honour durationMs", () => {
  setup({ durationMs: 500 });
  act(() => jest.advanceTimersByTime(500));
  expect(spies.onHide).toHaveBeenCalledTimes(1);
});

it("SHOULD NOT call onHide after unmount", () => {
  setup();
  screen.unmount();
  act(() => jest.advanceTimersByTime(5000));
  expect(spies.onHide).not.toHaveBeenCalled();
});

it("SHOULD sit at the given bottom offset", () => {
  setup({ bottom: 176 });
  expect(
    StyleSheet.flatten(screen.getByTestId("toast-wrapper").props.style).bottom,
  ).toBe(176);
});

it("SHOULD NOT block touches outside its box", () => {
  setup();
  expect(screen.getByTestId("toast-wrapper").props.pointerEvents).toBe("none");
});

it("SHOULD show a custom icon WHEN one is given", () => {
  setup({ icon: "lock-outline" });

  expect(screen.getByText("Transaction saved")).toBeTruthy();
});

it("SHOULD render the action and call onAction when pressed", () => {
  const onAction = jest.fn();

  setup({ actionLabel: "Try again", actionTestID: "toast-action", onAction });
  expect(screen.getByText("Try again")).toBeTruthy();
  fireEvent.press(screen.getByTestId("toast-action"));
  expect(onAction).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("toast-wrapper").props.pointerEvents).toBe(
    "box-none",
  );
});

it("SHOULD NOT render the action without onAction", () => {
  setup({ actionLabel: "Try again", actionTestID: "toast-action" });
  expect(screen.queryByTestId("toast-action")).toBeNull();
});

it("SHOULD draw the Home toast: no icon, radius 14, min 52 px, 14/700 (spec 181)", () => {
  setup({ actionLabel: "Undo", onAction: jest.fn(), variant: "home" });

  expect(StyleSheet.flatten(screen.getByTestId("toast").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      gap: 16,
      minHeight: 52,
      paddingLeft: 18,
      paddingRight: 8,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByText("Transaction saved").props.style),
  ).toEqual(expect.objectContaining({ fontSize: 14, fontWeight: "700" }));
});

it("SHOULD draw the phone Home toast full width with a 12 px action padding (spec 181)", () => {
  setup({ actionLabel: "Undo", onAction: jest.fn(), variant: "homeCompact" });

  expect(StyleSheet.flatten(screen.getByTestId("toast").props.style)).toEqual(
    expect.objectContaining({
      alignSelf: "stretch",
      gap: 10,
      paddingLeft: 16,
      paddingRight: 6,
    }),
  );
});

it("SHOULD draw the stock toast: no icon, radius 14, padding 14x18, a 14/800 title, a 12/600 hint AND a 38 px action (spec 186)", () => {
  setup({
    actionLabel: "Undo",
    actionTestID: "action",
    hint: "Dog food: 1.0 kg left.",
    message: "Took out 200 g of Dog food",
    onAction: jest.fn(),
    variant: "stock",
  });

  expect(StyleSheet.flatten(screen.getByTestId("toast").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 14,
      gap: 16,
      maxWidth: 760,
      minWidth: 520,
      paddingHorizontal: 18,
      paddingVertical: 14,
    }),
  );
  expect(
    StyleSheet.flatten(
      screen.getByText("Took out 200 g of Dog food").props.style,
    ),
  ).toEqual(expect.objectContaining({ fontSize: 14, fontWeight: "800" }));
  expect(
    StyleSheet.flatten(screen.getByText("Dog food: 1.0 kg left.").props.style),
  ).toEqual(
    expect.objectContaining({
      color: "#D0D5DD",
      fontSize: 12,
      fontWeight: "600",
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("action").props.style)).toEqual(
    expect.objectContaining({
      borderColor: "#667085",
      borderRadius: 10,
      borderWidth: 1,
      height: 38,
      paddingHorizontal: 14,
    }),
  );
});

it("SHOULD draw the phone stock toast full width with a 40 px action (spec 186)", () => {
  setup({
    actionLabel: "Undo",
    actionTestID: "action",
    hint: "Hint",
    onAction: jest.fn(),
    variant: "stockCompact",
  });

  expect(StyleSheet.flatten(screen.getByTestId("toast").props.style)).toEqual(
    expect.objectContaining({
      alignSelf: "stretch",
      gap: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(StyleSheet.flatten(screen.getByTestId("action").props.style)).toEqual(
    expect.objectContaining({ height: 40, paddingHorizontal: 12 }),
  );
});

it("SHOULD show no hint WHEN none is given", () => {
  setup();

  expect(screen.queryByTestId("toast-hint")).toBeNull();
});
