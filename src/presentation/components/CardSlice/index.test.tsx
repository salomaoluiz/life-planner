import { screen } from "@testing-library/react-native";
import { StyleSheet, Text } from "react-native";

import { render } from "@tests";

import CardSlice from "./index";

function styleOf(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

it("SHOULD round AND border the whole card WHEN single", () => {
  render(
    <CardSlice edge="single" testID="slice">
      <Text>body</Text>
    </CardSlice>,
  );

  expect(styleOf("slice")).toMatchObject({
    borderBottomWidth: 1,
    borderTopWidth: 1,
  });
  expect(styleOf("slice").borderTopLeftRadius).toBeGreaterThan(0);
  expect(styleOf("slice").borderBottomLeftRadius).toBeGreaterThan(0);
});

it("SHOULD open the card on top, continue it in the middle AND close it at the bottom", () => {
  render(
    <>
      <CardSlice edge="top" testID="top">
        <Text>a</Text>
      </CardSlice>
      <CardSlice divider edge="middle" testID="middle">
        <Text>b</Text>
      </CardSlice>
      <CardSlice edge="bottom" testID="bottom">
        <Text>c</Text>
      </CardSlice>
    </>,
  );

  expect(styleOf("top")).toMatchObject({
    borderBottomLeftRadius: 0,
    borderBottomWidth: 0,
    borderTopWidth: 1,
  });
  expect(styleOf("middle")).toMatchObject({
    borderBottomWidth: 0,
    borderLeftWidth: 1,
    borderTopWidth: 0,
  });
  expect(styleOf("bottom")).toMatchObject({
    borderBottomWidth: 1,
    borderTopWidth: 0,
  });
});
