import {
  getLastTravelPlacement,
  resetTravelPlacement,
  setLastTravelPlacement,
} from "./homeTravelPlacementStore";

beforeEach(() => resetTravelPlacement());

it("SHOULD remember the last placement of the session AND forget it on reset", () => {
  expect(getLastTravelPlacement()).toBeNull();

  setLastTravelPlacement("TOP");

  expect(getLastTravelPlacement()).toBe("TOP");

  resetTravelPlacement();

  expect(getLastTravelPlacement()).toBeNull();
});
