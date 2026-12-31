import { fireEvent, render, screen } from "@tests";

import { RoutineExpenseGroupType } from "@domain/entities/routine/RoutineExpenseEntities";

import ExpenseScopeDialog, { ExpenseScopeDialogProps } from "./index";

function setup(props: Partial<ExpenseScopeDialogProps> = {}) {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();
  render(
    <ExpenseScopeDialog
      groupType={RoutineExpenseGroupType.RECURRENCE}
      kind="unlink"
      onCancel={onCancel}
      onConfirm={onConfirm}
      visible
      {...props}
    />,
  );

  return { onCancel, onConfirm };
}

it("SHOULD offer the three scopes in the 030 order with the first one picked AND the unlink body", () => {
  setup();

  const options = [
    "routines.expenses.scope.ONLY_THIS",
    "routines.expenses.scope.THIS_AND_NEXT",
    "routines.expenses.scope.ALL",
  ].map((id) => screen.getByTestId(id));

  expect(
    options.map((option) => option.props.accessibilityState.checked),
  ).toEqual([true, false, false]);
  expect(
    screen.getByText("routines.expenses.scope.unlinkTitle"),
  ).toBeOnTheScreen();
  expect(screen.getByText("routines.expenses.scope.body")).toBeOnTheScreen();
  expect(
    screen.getByText(/routines.expenses.scope.options.ONLY_THIS/),
  ).toBeOnTheScreen();
});

it("SHOULD confirm with the picked scope", () => {
  const { onConfirm } = setup();

  fireEvent.press(screen.getByTestId("routines.expenses.scope.THIS_AND_NEXT"));
  fireEvent.press(screen.getByTestId("routines.expenses.scope.confirm"));

  expect(onConfirm).toHaveBeenCalledWith("THIS_AND_NEXT");
});

it("SHOULD confirm ONLY_THIS WHEN nothing was picked AND call nothing on cancel", () => {
  const { onCancel, onConfirm } = setup();

  fireEvent.press(screen.getByTestId("routines.expenses.scope.confirm"));
  expect(onConfirm).toHaveBeenCalledWith("ONLY_THIS");

  fireEvent.press(screen.getByTestId("routines.expenses.scope.cancel"));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

it("SHOULD title the change task question AND leave out the unlink body", () => {
  setup({ kind: "changeTask" });

  expect(
    screen.getByText("routines.expenses.scope.changeTitle"),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("routines.expenses.scope.confirmChange"),
  ).toBeOnTheScreen();
  expect(screen.queryByText("routines.expenses.scope.body")).toBeNull();
});

it("SHOULD draw nothing WHEN hidden OR the group needs no scope", () => {
  setup({ visible: false });
  expect(screen.queryByTestId("routines.expenses.scope.dialog")).toBeNull();
  screen.unmount();
  setup({ groupType: RoutineExpenseGroupType.SINGLE });
  expect(screen.queryByTestId("routines.expenses.scope.dialog")).toBeNull();
});

it("SHOULD start at ONLY_THIS again WHEN it opens a second time", () => {
  const { onConfirm } = setup();

  fireEvent.press(screen.getByTestId("routines.expenses.scope.ALL"));
  screen.rerender(
    <ExpenseScopeDialog
      groupType={RoutineExpenseGroupType.RECURRENCE}
      kind="unlink"
      onCancel={jest.fn()}
      onConfirm={onConfirm}
      visible={false}
    />,
  );
  screen.rerender(
    <ExpenseScopeDialog
      groupType={RoutineExpenseGroupType.RECURRENCE}
      kind="unlink"
      onCancel={jest.fn()}
      onConfirm={onConfirm}
      visible
    />,
  );
  fireEvent.press(screen.getByTestId("routines.expenses.scope.confirm"));

  expect(onConfirm).toHaveBeenCalledWith("ONLY_THIS");
});
