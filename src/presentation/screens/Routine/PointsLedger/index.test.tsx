import { fireEvent, render, screen } from "@tests";

import PointsLedger from "./";
import usePointsLedgerViewModel from "./hooks/usePointsLedgerViewModel";
import { Wide } from "./views";

jest.mock("./hooks/usePointsLedgerViewModel");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

it("SHOULD draw the statement of the family AND move the month", () => {
  const onPrev = jest.fn();

  jest.mocked(usePointsLedgerViewModel).mockReturnValue({
    canNext: false,
    canPrev: true,
    familyId: "f-1",
    hasMore: false,
    isError: false,
    isLoading: false,
    lines: [
      {
        date: "24 dec",
        key: "a",
        pointsText: "+35",
        struck: false,
        title: "Bathroom",
        tone: "income",
      },
    ],
    loadingMore: false,
    monthLabel: "December 2026",
    onLoadMore: jest.fn(),
    onNext: jest.fn(),
    onPrev,
    onRetry: jest.fn(),
    subtitle: "Silva",
    summary: undefined,
  } as never);
  render(<PointsLedger />);

  fireEvent.press(screen.getByTestId("routines.points.ledger.month.prev"));

  expect(screen.getByTestId("routines.points.ledger.screen")).toBeOnTheScreen();
  expect(screen.getByText("+35")).toBeOnTheScreen();
  expect(onPrev).toHaveBeenCalled();
});

it("SHOULD draw the statement in the wide view", () => {
  const vm = {
    canNext: false,
    canPrev: false,
    familyId: "f-1",
    hasMore: false,
    isError: false,
    isLoading: false,
    lines: [],
    loadingMore: false,
    monthLabel: "December 2026",
    onLoadMore: jest.fn(),
    onNext: jest.fn(),
    onPrev: jest.fn(),
    onRetry: jest.fn(),
    subtitle: "Silva",
    summary: undefined,
  } as never;

  render(<Wide vm={vm} />);

  expect(screen.getByTestId("routines.points.ledger.screen")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.points.ledger.month")).toBeOnTheScreen();
});
