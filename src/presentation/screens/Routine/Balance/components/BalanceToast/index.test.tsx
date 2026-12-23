import { fireEvent, render, screen } from "@tests";

import BalanceToast from "./";

it("SHOULD show the message with Undo AND call the undo after hiding the toast", () => {
  const onHide = jest.fn();
  const undo = jest.fn();

  render(
    <BalanceToast onHide={onHide} toast={{ id: 1, message: "Done", undo }} />,
  );
  fireEvent.press(screen.getByTestId("routines.balance.toast.undo"));

  expect(screen.getByText("Done")).toBeOnTheScreen();
  expect(onHide).toHaveBeenCalled();
  expect(undo).toHaveBeenCalled();
});

it("SHOULD show a notice with no action", () => {
  render(
    <BalanceToast onHide={jest.fn()} toast={{ id: 2, message: "Stale" }} />,
  );

  expect(screen.getByText("Stale")).toBeOnTheScreen();
  expect(screen.queryByTestId("routines.balance.toast.undo")).toBeNull();
});

it("SHOULD stay hidden without a toast", () => {
  render(<BalanceToast onHide={jest.fn()} toast={null} />);

  expect(screen.queryByTestId("routines.balance.toast")).toBeNull();
});
