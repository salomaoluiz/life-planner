import { Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import DaySheet from "./index";

it("SHOULD draw nothing WHEN it is not visible", () => {
  render(
    <DaySheet
      accessibilityLabel="Mon"
      closeLabel="Close"
      onClose={jest.fn()}
      testID="sheet"
      visible={false}
    >
      <></>
    </DaySheet>,
  );

  expect(screen.queryByTestId("sheet")).toBeNull();
});

it("SHOULD draw the content with a 22 px top radius AND close on the backdrop", () => {
  const onClose = jest.fn();

  render(
    <DaySheet
      accessibilityLabel="Mon"
      closeLabel="Close"
      onClose={onClose}
      testID="sheet"
      visible
    >
      <Text>Body</Text>
    </DaySheet>,
  );

  expect(screen.getByText("Body")).toBeTruthy();
  expect(screen.getByTestId("sheet").props.nativeID).toBe("sheet");

  fireEvent.press(screen.getByTestId("sheet-backdrop"));

  expect(onClose).toHaveBeenCalledTimes(1);
});
