import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { IconButton } from "@components/Icon";

import { mocks, setup } from "./mocks/index.mocks";

it("SHOULD render the icon with the correct props", () => {
  setup();

  const component = screen.getByTestId(mocks.defaultProps.testID);

  expect(component.props).toEqual({
    children: undefined,
    color: "black",
    size: 20,
    source: "google",
    testID: "default-icon",
  });
});

it("SHOULD render an IconButton with role, label and 44 px target and call onPress", () => {
  const onPress = jest.fn();
  render(
    <IconButton
      accessibilityLabel="Close"
      name="close"
      onPress={onPress}
      testID="icon-button"
    />,
  );
  const button = screen.getByTestId("icon-button");

  fireEvent.press(button);

  expect(onPress).toHaveBeenCalledTimes(1);
  expect(button.props.accessibilityLabel).toBe("Close");
  expect(button.props.accessibilityRole).toBe("button");
  expect(StyleSheet.flatten(button.props.style)).toEqual(
    expect.objectContaining({ borderWidth: 1, height: 44, width: 44 }),
  );
});

it("SHOULD drop fill and border WHEN plain", () => {
  render(
    <IconButton
      accessibilityLabel="Close"
      name="close"
      onPress={jest.fn()}
      testID="icon-button"
      variant="plain"
    />,
  );
  const style = StyleSheet.flatten(
    screen.getByTestId("icon-button").props.style,
  );

  expect(style.borderWidth).toBeUndefined();
  expect(style.backgroundColor).toBeUndefined();
});

it("SHOULD be a square outlined button WHEN cornerRadius and outlined are set (spec 176)", () => {
  render(
    <IconButton
      accessibilityLabel="Next week"
      cornerRadius={12}
      name="chevron-right"
      onPress={jest.fn()}
      testID="icon-button"
      variant="outlined"
    />,
  );
  const style = StyleSheet.flatten(
    screen.getByTestId("icon-button").props.style,
  );

  expect(style).toEqual(
    expect.objectContaining({ borderRadius: 12, borderWidth: 1 }),
  );
});

it("SHOULD be a surface button with no line WHEN the variant is surface (spec 179)", () => {
  render(
    <IconButton
      accessibilityLabel="Back"
      cornerRadius={12}
      name="chevron-left"
      onPress={jest.fn()}
      testID="icon-button"
      variant="surface"
    />,
  );
  const style = StyleSheet.flatten(
    screen.getByTestId("icon-button").props.style,
  );

  expect(style).toEqual(
    expect.objectContaining({ borderRadius: 12, height: 44, width: 44 }),
  );
  expect(style.borderWidth).toBeUndefined();
  expect(style.backgroundColor).toBeDefined();
});

it("SHOULD take the exact side WHEN diameter is set (spec 179)", () => {
  render(
    <IconButton
      accessibilityLabel="More"
      cornerRadius={12}
      diameter={40}
      name="dots-horizontal"
      onPress={jest.fn()}
      testID="icon-button"
      variant="outlined"
    />,
  );
  const style = StyleSheet.flatten(
    screen.getByTestId("icon-button").props.style,
  );

  expect(style).toEqual(expect.objectContaining({ height: 40, width: 40 }));
});
