import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import EmptyTemplates from "./index";

function setup() {
  const props = {
    allLabel: "See all templates",
    allTestID: "all",
    body: "Start from a template",
    onAll: jest.fn(),
    onGroup: jest.fn(),
    onScratch: jest.fn(),
    scratchLabel: "Create from scratch",
    scratchTestID: "scratch",
    testID: "empty",
    tiles: [
      {
        count: "2 templates",
        icon: "paw",
        key: "PET",
        label: "Pet",
        testID: "tile-pet",
        tileColor: "#B45309",
        tint: "#FFF4E0",
      },
    ],
    title: "You don't have routines yet",
  };

  render(<EmptyTemplates {...props} />);

  return props;
}

it("SHOULD draw a white card of radius 24 with padding 40", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("empty").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 24, padding: 40 }),
  );
});

it("SHOULD call the handlers of the tile AND the two buttons", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("tile-pet"));
  fireEvent.press(screen.getByTestId("scratch"));
  fireEvent.press(screen.getByTestId("all"));

  expect(props.onGroup).toHaveBeenCalledWith("PET");
  expect(props.onScratch).toHaveBeenCalled();
  expect(props.onAll).toHaveBeenCalled();
});
