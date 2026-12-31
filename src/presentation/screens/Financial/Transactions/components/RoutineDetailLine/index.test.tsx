import { router } from "expo-router";

import { fireEvent, render, screen } from "@tests";

import RoutineDetailLine from "./";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

it("SHOULD show the routine AND its task WHEN the row has one, and open the routine on the month of the row", () => {
  render(
    <RoutineDetailLine
      date="2026-12-03"
      routineId="r-1"
      routineName="Mel's care"
      taskName="Yearly vaccine"
    />,
  );

  expect(
    screen.getByText("financial.transactions.routine.label"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(
      'financial.transactions.routine.line {"routine":"Mel\'s care","task":"Yearly vaccine"}',
    ),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("finance.transactionDetail.routine"));

  expect(router.push).toHaveBeenCalledWith(
    "/routines/detail/r-1?tab=expenses&month=2026-12",
  );
});

it("SHOULD show the routine alone WHEN the row has no task", () => {
  render(
    <RoutineDetailLine
      date="2026-12-03"
      routineId="r-1"
      routineName="Mel's care"
    />,
  );

  expect(screen.getByText("Mel's care")).toBeOnTheScreen();
  expect(screen.queryByText(/routine.line/)).toBeNull();
});
