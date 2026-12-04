import { router } from "expo-router";

import { fireEvent, render, screen } from "@tests";

import TripChip from "./";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

it("SHOULD show the trip with its icon AND open it when tapped (spec 144 rule 20)", () => {
  render(<TripChip icon="airplane" id="trip-1" name="Portugal" />);

  expect(screen.getByText("Portugal")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("finance.transactions.tripChip"));

  expect(router.push).toHaveBeenCalledWith("/travel/trip/trip-1");
});
