import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import ExpenseCandidateRow, { ExpenseCandidateRowProps } from "./index";

function setup(props: Partial<ExpenseCandidateRowProps> = {}) {
  const onPress = jest.fn();
  render(
    <ExpenseCandidateRow
      amount="R$ 48,90"
      description="Pet shop"
      meta="22 dec · Pet › Food"
      onPress={onPress}
      selected={false}
      testID="cand"
      {...props}
    />,
  );

  return onPress;
}

function style(id = "cand") {
  return StyleSheet.flatten(screen.getByTestId(id).props.style);
}

function textStyle(text: string) {
  return StyleSheet.flatten(screen.getByText(text).props.style);
}

it("SHOULD draw the wide row with radius 12, a 1 px line, padding 12x14 AND gap 12 (spec 187)", () => {
  setup();

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FFFFFF",
      borderRadius: 12,
      borderWidth: 1,
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(textStyle("Pet shop")).toEqual(
    expect.objectContaining({ fontSize: 14, fontWeight: "800" }),
  );
  expect(textStyle("22 dec · Pet › Food")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "600" }),
  );
  expect(textStyle("R$ 48,90")).toEqual(
    expect.objectContaining({ fontSize: 14, textAlign: "right" }),
  );
});

it("SHOULD draw the picked row with the accent line AND the soft accent fill WHEN selected", () => {
  setup({ selected: true });

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#E8EAFC",
      borderColor: "#3F4AC0",
    }),
  );
  expect(screen.getByTestId("cand").props.accessibilityState).toEqual(
    expect.objectContaining({ checked: true }),
  );
});

it("SHOULD draw the phone row with padding 10x12, gap 10, an 11/600 meta AND a 13/800 amount WHEN compact", () => {
  setup({ size: "compact" });

  expect(style()).toEqual(
    expect.objectContaining({
      gap: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
    }),
  );
  expect(textStyle("22 dec · Pet › Food").fontSize).toBe(11);
  expect(textStyle("R$ 48,90").fontSize).toBe(13);
});

it("SHOULD show the routine it is linked to with its own id", () => {
  setup({ linkedLabel: 'linked to "Walks"' });

  expect(screen.getByTestId("cand.linked").props.children).toBe(
    'linked to "Walks"',
  );
});

it("SHOULD call onPress AND set nativeID to its id", () => {
  const onPress = setup();

  fireEvent.press(screen.getByTestId("cand"));

  expect(onPress).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId("cand").props.nativeID).toBe("cand");
});
