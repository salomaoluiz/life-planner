import { fireEvent, render, screen } from "@tests";

import LedgerBlock, { LedgerBlockProps } from "./";

function setup(overrides: Partial<LedgerBlockProps> = {}) {
  const props: LedgerBlockProps = {
    canNext: false,
    canPrev: true,
    compact: false,
    hasMore: false,
    isError: false,
    isLoading: false,
    lines: [
      {
        date: "24 dec",
        key: "a",
        pointsText: "+35",
        struck: false,
        title: "Bathroom · House · Heavy",
        tone: "income",
      },
      {
        date: "23 dec",
        key: "b",
        pointsText: "0",
        struck: true,
        subtitle: "refused",
        title: "Reward: Movie",
        tone: "secondary",
      },
    ],
    loadingMore: false,
    monthLabel: "December 2026",
    onLoadMore: jest.fn(),
    onNext: jest.fn(),
    onPrev: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };

  render(<LedgerBlock {...props} />);

  return props;
}

it("SHOULD list the lines with their sign AND the month", () => {
  setup();

  expect(screen.getByText("+35")).toBeOnTheScreen();
  expect(screen.getByText("refused")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.points.ledger.month")).toBeOnTheScreen();
});

it("SHOULD move the month WHEN the arrows are enabled", () => {
  const props = setup();

  fireEvent.press(screen.getByTestId("routines.points.ledger.month.prev"));

  expect(props.onPrev).toHaveBeenCalled();
});

it("SHOULD load more WHEN there is another page", () => {
  const props = setup({ hasMore: true });

  fireEvent.press(screen.getByTestId("routines.points.ledger.more"));

  expect(props.onLoadMore).toHaveBeenCalled();
});

it("SHOULD say the month is empty", () => {
  setup({ lines: [] });

  expect(screen.getByTestId("routines.points.ledger.empty")).toBeOnTheScreen();
});
