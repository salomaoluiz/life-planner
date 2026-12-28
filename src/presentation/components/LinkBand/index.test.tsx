import { Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import LinkBand from "./index";

describe("LinkBand (spec 172)", () => {
  it("SHOULD render its children AND call onPress", () => {
    const onPress = jest.fn();
    render(
      <LinkBand accessibilityLabel="Open" onPress={onPress} testID="band">
        <Text>+12</Text>
      </LinkBand>,
    );

    fireEvent.press(screen.getByTestId("band"));

    expect(screen.getByText("+12")).toBeOnTheScreen();
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
