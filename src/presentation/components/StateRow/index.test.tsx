import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import StateRow from "./index";

function setup(props: Partial<React.ComponentProps<typeof StateRow>> = {}) {
  const onPress = jest.fn();

  render(
    <StateRow
      accessibilityLabel="Trash, Done, at home. Open task history"
      line="House · at home"
      onPress={onPress}
      state="DONE"
      stateLabel="Done"
      testID="row"
      title="Trash"
      {...props}
    />,
  );

  return onPress;
}

it("SHOULD draw the web row min 52 high with radius 12 AND show the state word (spec 183)", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 12, minHeight: 52 }),
  );
  expect(screen.getByTestId("row-state").props.children).toBe("Done");
  expect(screen.getByTestId("row-title").props.children).toBe("Trash");
  expect(screen.getByTestId("row-line").props.children).toBe("House · at home");
});

it("SHOULD open on press", () => {
  const onPress = setup();

  fireEvent.press(screen.getByTestId("row"));

  expect(onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD draw a missed row with a dashed state box AND drop the word on the phone", () => {
  setup({ compact: true, state: "MISSED" });

  expect(screen.queryByTestId("row-state")).toBeNull();
  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({ paddingHorizontal: 10 }),
  );
});
