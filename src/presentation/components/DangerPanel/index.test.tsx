import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import DangerPanel from "./index";

function setup() {
  const onCancel = jest.fn();
  const onConfirm = jest.fn();

  render(
    <DangerPanel
      body="3 tasks lose their room."
      cancelLabel="Cancel"
      confirmLabel="Delete"
      onCancel={onCancel}
      onConfirm={onConfirm}
      testID="danger"
      title='Delete "Laundry"?'
    />,
  );

  return { onCancel, onConfirm };
}

it("SHOULD draw the panel with the danger fill, a soft line AND radius 14 (spec 185)", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("danger").props.style)).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.expenseSoft,
      borderRadius: 14,
      borderWidth: 1,
      gap: 8,
      paddingHorizontal: 16,
      paddingVertical: 14,
    }),
  );
});

it("SHOULD draw the buttons 36 high with radius 10 AND the solid Delete", () => {
  setup();

  expect(
    StyleSheet.flatten(screen.getByTestId("danger-confirm").props.style),
  ).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.expense,
      borderRadius: 10,
      height: 36,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("danger-cancel").props.style),
  ).toEqual(expect.objectContaining({ borderRadius: 10, height: 36 }));
});

it("SHOULD report the Cancel and the Delete AND set nativeID = testID", () => {
  const { onCancel, onConfirm } = setup();

  fireEvent.press(screen.getByTestId("danger-cancel"));
  fireEvent.press(screen.getByTestId("danger-confirm"));

  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("danger-confirm").props.nativeID).toBe(
    "danger-confirm",
  );
});
