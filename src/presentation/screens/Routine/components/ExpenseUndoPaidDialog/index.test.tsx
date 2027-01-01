import { fireEvent, render, screen } from "@tests";

import routineTestIds from "@screens/Routine/testIds";

import ExpenseUndoPaidDialog from "./index";

const ids = routineTestIds.expensePlan;

it("SHOULD say the expense was already paid AND offer Open expense and Close", () => {
  const onClose = jest.fn();
  const onOpenExpense = jest.fn();
  render(
    <ExpenseUndoPaidDialog
      onClose={onClose}
      onOpenExpense={onOpenExpense}
      visible
    />,
  );

  expect(screen.getByText("routines.expensePlan.undoPaid")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(ids.undoPaidOpen));
  fireEvent.press(screen.getByTestId(ids.undoPaidClose));

  expect(onOpenExpense).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD draw nothing while it is not visible", () => {
  render(
    <ExpenseUndoPaidDialog
      onClose={jest.fn()}
      onOpenExpense={jest.fn()}
      visible={false}
    />,
  );

  expect(screen.queryByTestId(ids.undoPaid)).toBeNull();
});
