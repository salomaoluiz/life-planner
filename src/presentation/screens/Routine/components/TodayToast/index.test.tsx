import { StyleSheet } from "react-native";

import { act, fireEvent, render, screen } from "@tests";

import TodayToast from "./index";

const mockOpenTransactionModal = jest.fn();

jest.mock(
  "@screens/Financial/Transactions/pending/openTransactionModal",
  () => ({
    __esModule: true,
    default: (params: Record<string, string>) =>
      mockOpenTransactionModal(params),
  }),
);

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

it("SHOULD use the stock toast WHEN the mark touched the stock AND the compact one on the phone (spec 186 FR 18)", () => {
  const { rerender } = render(
    <TodayToast
      onHide={jest.fn()}
      toast={{
        hint: "Dog food: 1 kg left.",
        id: 1,
        message: "Took out 200 g of Dog food",
        stock: true,
        undo: jest.fn(),
      }}
    />,
  );

  expect(screen.getByText("Dog food: 1 kg left.")).toBeOnTheScreen();
  expect(
    StyleSheet.flatten(screen.getByTestId("routines.today.toast").props.style),
  ).toEqual(
    expect.objectContaining({
      maxWidth: 760,
      minWidth: 520,
      paddingVertical: 14,
    }),
  );

  rerender(
    <TodayToast
      compact
      onHide={jest.fn()}
      toast={{
        id: 2,
        message: "Took out 200 g of Dog food",
        stock: true,
        undo: jest.fn(),
      }}
    />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("routines.today.toast").props.style),
  ).toEqual(expect.objectContaining({ paddingVertical: 12 }));
});

it("SHOULD keep the default look for a toast that is not about the stock", () => {
  render(
    <TodayToast onHide={jest.fn()} toast={{ id: 3, message: "Dishes done" }} />,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("routines.today.toast").props.style),
  ).not.toEqual(expect.objectContaining({ minWidth: 520 }));
});

it("SHOULD show the paid expense dialog, not a toast, WHEN an undo was refused (spec 188)", () => {
  const onHide = jest.fn();
  render(
    <TodayToast
      onHide={onHide}
      toast={{ id: 3, message: "paid", paidRowId: "row-1" }}
    />,
  );

  expect(screen.queryByTestId("routines.today.toast")).toBeNull();
  expect(screen.getByTestId("routines.expensePlan.undoPaid")).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId("routines.expensePlan.undoPaid.open"));

  expect(mockOpenTransactionModal).toHaveBeenCalledWith({ id: "row-1" });
  expect(onHide).toHaveBeenCalledTimes(1);
});
