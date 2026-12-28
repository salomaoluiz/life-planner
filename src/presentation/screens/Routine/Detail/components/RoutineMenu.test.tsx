import { Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import RoutineMenu from "./RoutineMenu";

jest.mock("@presentation/hooks/useIsWideLayout", () => jest.fn());

import useIsWideLayout from "@presentation/hooks/useIsWideLayout";

function setup(wide: boolean) {
  jest.mocked(useIsWideLayout).mockReturnValue(wide);
  const onClose = jest.fn();
  const onPress = jest.fn();

  render(
    <RoutineMenu
      anchor={<Text>anchor</Text>}
      closeLabel="Close"
      items={[
        { key: "a", label: "Archive", onPress, testID: "a" },
        { destructive: true, key: "d", label: "Delete", onPress, testID: "d" },
        { disabled: true, key: "m", label: "Move", onPress, testID: "m" },
      ]}
      onClose={onClose}
      title="Menu"
      visible
    />,
  );

  return { onClose, onPress };
}

it.each([true, false])(
  "SHOULD close AND act WHEN an entry is pressed (wide: %s)",
  (wide) => {
    const { onClose, onPress } = setup(wide);

    fireEvent.press(screen.getByTestId("a"));

    expect(onClose).toHaveBeenCalled();
    expect(onPress).toHaveBeenCalledTimes(1);
  },
);

it("SHOULD not act on a disabled entry", () => {
  const { onPress } = setup(true);

  fireEvent.press(screen.getByTestId("m"));

  expect(onPress).not.toHaveBeenCalled();
  expect(screen.getByTestId("m").props.accessibilityState.disabled).toBe(true);
});
