import { router } from "expo-router";

import { fireEvent, render, screen } from "@tests";

import RoutineRowChip from "./";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

it("SHOULD show 'Routine: <name>' AND open the Expenses tab on the month of the row", () => {
  render(
    <RoutineRowChip
      date="2026-12-03T00:00:00.000Z"
      name="Mel's care"
      routineId="r-1"
      rowId="tx-1"
    />,
  );

  expect(
    screen.getByText(
      'financial.transactions.routine.chip {"name":"Mel\'s care"}',
    ),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("finance.transaction.routineChip.tx-1"));

  expect(router.push).toHaveBeenCalledWith(
    "/routines/detail/r-1?tab=expenses&month=2026-12",
  );
});
