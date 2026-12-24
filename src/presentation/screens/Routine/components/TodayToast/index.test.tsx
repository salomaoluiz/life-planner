import { act, fireEvent, render, screen } from "@tests";

import TodayToast from "./index";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it("SHOULD show the message AND undo ONCE, hiding the toast", () => {
  const undo = jest.fn();
  const onHide = jest.fn();
  render(
    <TodayToast
      onHide={onHide}
      toast={{ id: 1, message: "Dishes done", undo }}
    />,
  );

  expect(screen.getByText("Dishes done")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.today.toast").props.role).toBe("status");

  fireEvent.press(screen.getByTestId("routines.today.toast-undo"));

  expect(undo).toHaveBeenCalledTimes(1);
  expect(onHide).toHaveBeenCalledTimes(1);
});

it("SHOULD hide by itself after five seconds", () => {
  const onHide = jest.fn();
  render(
    <TodayToast onHide={onHide} toast={{ id: 1, message: "Dishes done" }} />,
  );

  act(() => {
    jest.advanceTimersByTime(5000);
  });

  expect(onHide).toHaveBeenCalledTimes(1);
});

it("SHOULD offer no Undo on an error toast", () => {
  render(
    <TodayToast onHide={jest.fn()} toast={{ id: 2, message: "Failed" }} />,
  );

  expect(screen.queryByTestId("routines.today.toast-undo")).toBeNull();
});

it("SHOULD draw nothing without a toast", () => {
  render(<TodayToast onHide={jest.fn()} toast={null} />);

  expect(screen.queryByTestId("routines.today.toast")).toBeNull();
});

it("SHOULD use the ids it is given WHEN a screen has its own (spec 179)", () => {
  render(
    <TodayToast
      onHide={jest.fn()}
      testIDs={{ toast: "custom.toast", undo: "custom.undo" }}
      toast={{ id: 1, message: "Done", undo: jest.fn() }}
    />,
  );

  expect(screen.getByTestId("custom.toast")).toBeOnTheScreen();
  expect(screen.getByTestId("custom.undo")).toBeOnTheScreen();
});
