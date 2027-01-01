import { fireEvent, render, screen } from "@tests";

import transactionFormTestIds from "@screens/Financial/Transactions/modals/NewTransactionModal/testIds";

import ManagedByRoutineCard from "./index";

function setup(
  props: Partial<Parameters<typeof ManagedByRoutineCard>[0]> = {},
) {
  const handlers = { onEditInRoutine: jest.fn(), onSkipInRoutine: jest.fn() };

  render(
    <ManagedByRoutineCard
      isOpenOccurrence={false}
      routineName="House care"
      {...handlers}
      {...props}
    />,
  );

  return handlers;
}

it("SHOULD name the routine, keep the rhythm in the task AND open it with Edit in the routine", () => {
  const { onEditInRoutine } = setup();

  expect(
    screen.getByText(
      'financial.transactions.managedByRoutine {"routine":"House care"}',
    ),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("financial.transactions.scopeManagedHint"),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(transactionFormTestIds.editInRoutine));

  expect(onEditInRoutine).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId(transactionFormTestIds.skipInRoutine)).toBeNull();
});

it("SHOULD offer Skip in the routine on the open occurrence", () => {
  const { onSkipInRoutine } = setup({ isOpenOccurrence: true });

  fireEvent.press(screen.getByTestId(transactionFormTestIds.skipInRoutine));

  expect(onSkipInRoutine).toHaveBeenCalledTimes(1);
});

it("SHOULD fall back to the word Routine WHEN the name is not known", () => {
  setup({ routineName: "" });

  expect(
    screen.getByText(
      'financial.transactions.managedByRoutine {"routine":"financial.transactions.routine.label"}',
    ),
  ).toBeOnTheScreen();
});
