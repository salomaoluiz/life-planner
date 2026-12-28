import { fireEvent, render, screen } from "@tests";

import ChangeExpenseTaskDialog, { ChangeExpenseTaskDialogProps } from "./index";

const tasks = [
  { archivedAt: null, id: "t-1", name: "Bath" },
  { archivedAt: null, id: "t-2", name: "Food" },
  { archivedAt: "2026-01-01", id: "t-3", name: "Old" },
];

function setup(props: Partial<ChangeExpenseTaskDialogProps> = {}) {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();
  render(
    <ChangeExpenseTaskDialog
      current="t-1"
      onCancel={onCancel}
      onConfirm={onConfirm}
      tasks={tasks}
      visible
      {...props}
    />,
  );

  return { onCancel, onConfirm };
}

it("SHOULD title the dialog AND keep the confirm off while the task is the current one", () => {
  setup();

  expect(
    screen.getByText("routines.expenses.changeTask.title"),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.expenses.changeTask.confirm").props
      .accessibilityState,
  ).toEqual(expect.objectContaining({ disabled: true }));
});

it("SHOULD confirm the picked task AND null for Routine only", () => {
  const { onConfirm } = setup();

  fireEvent.press(screen.getByTestId("routines.expenses.changeTask.select"));
  fireEvent.press(screen.getByText("Food"));
  fireEvent.press(screen.getByTestId("routines.expenses.changeTask.confirm"));

  expect(onConfirm).toHaveBeenCalledWith("t-2");

  fireEvent.press(screen.getByTestId("routines.expenses.changeTask.select"));
  fireEvent.press(screen.getByText("routines.expenses.noTask"));
  fireEvent.press(screen.getByTestId("routines.expenses.changeTask.confirm"));

  expect(onConfirm).toHaveBeenLastCalledWith(null);
});

it("SHOULD not offer an archived task AND cancel without writing", () => {
  const { onCancel, onConfirm } = setup({ current: null });

  fireEvent.press(screen.getByTestId("routines.expenses.changeTask.select"));

  expect(screen.queryByText("Old")).toBeNull();

  fireEvent.press(screen.getByTestId("routines.expenses.changeTask.cancel"));

  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).not.toHaveBeenCalled();
});

it("SHOULD draw nothing WHEN hidden", () => {
  setup({ visible: false });

  expect(
    screen.queryByTestId("routines.expenses.changeTask.dialog"),
  ).toBeNull();
});
