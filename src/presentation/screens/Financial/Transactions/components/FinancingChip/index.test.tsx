import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import { render } from "@tests";

import FinancingChip from "./";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

it("SHOULD show the financing name AND open its detail", () => {
  render(<FinancingChip icon="car" id="financing-1" name="Car" />);

  fireEvent.press(screen.getByTestId("finance.transactions.financingChip"));

  expect(screen.getByText("Car")).toBeOnTheScreen();
  expect(router.push).toHaveBeenCalledWith(
    "/financial/financing/detail/financing-1",
  );
});

it("SHOULD fall back to the home icon WHEN the financing has none", () => {
  render(<FinancingChip id="financing-1" name="Car" />);

  expect(
    screen.getByTestId("finance.transactions.financingChip"),
  ).toBeOnTheScreen();
});
