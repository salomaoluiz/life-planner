import { fireEvent, hasText, render, screen } from "@tests";

import InvestmentReviews from "./";
import { ReviewsVM, useReviewsViewModel } from "./hooks";
import { makeReviews } from "./mocks/fixtures";
import reviewsTestIds from "./testIds";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function makeVm(overrides: Partial<ReviewsVM> = {}): ReviewsVM {
  const data = makeReviews();

  return {
    agenda: [
      { assetId: "asset-1", left: 1, overdue: true },
      { assetId: "asset-2", left: 50, overdue: false },
    ],
    badge: {
      count: 3,
      key: "investment.reviews.badge.overdue",
      tone: "expense",
    },
    data,
    featured: data.featured,
    isDisabled: false,
    isEmpty: false,
    isError: false,
    isLoading: false,
    monthNames: () => ["dez", "jan", "fev", "mar", "abr", "mai"],
    months: 6,
    needsOwner: false,
    onOpenAsset: jest.fn(),
    onOwnerFilterChange: jest.fn(),
    onPostpone: jest.fn(),
    onRetry: jest.fn(),
    onReview: jest.fn(),
    onSettings: jest.fn(),
    onToastHide: jest.fn(),
    onUndo: jest.fn(),
    ownerChoices: [{ labelKey: "financial.common.all", value: "ALL" } as never],
    ownerFilter: "ALL",
    ownerId: "user-id",
    readOnlyScope: {
      guard: jest.fn(),
      notifyReadOnly: jest.fn(),
      onToastHide: jest.fn(),
      readOnly: false,
      toastVisible: false,
    },
    toast: undefined,
    today: "2026-12-03",
    windowTotalDays: 182,
    ...overrides,
  } as ReviewsVM;
}

function setup(overrides: Partial<ReviewsVM> = {}) {
  const vm = makeVm(overrides);

  jest.mocked(useReviewsViewModel).mockReturnValue(vm);

  return { vm, ...render(<InvestmentReviews />) };
}

describe("InvestmentReviews", () => {
  it("SHOULD render the featured asset, its changes since the last review, the queue AND the agenda", () => {
    setup();

    expect(screen.getByTestId(reviewsTestIds.featured)).toBeOnTheScreen();
    expect(hasText("HGLG11")).toBe(true);
    expect(hasText("investment.reviews.featured.title")).toBe(true);
    expect(hasText("investment.reviews.sinceRows.incomes")).toBe(true);
    expect(hasText("1× BUY")).toBe(true);
    expect(hasText("Vacancy went up.")).toBe(true);
    expect(screen.getByTestId(reviewsTestIds.badge)).toBeOnTheScreen();
    expect(
      screen.getByTestId(reviewsTestIds.queueItem("asset-2")),
    ).toBeOnTheScreen();
    expect(screen.getByTestId(reviewsTestIds.agenda)).toBeOnTheScreen();
    expect(
      screen.getByTestId(reviewsTestIds.agendaDot("asset-1")),
    ).toBeOnTheScreen();
  });

  it("SHOULD call the actions of the featured card, the queue AND the settings button", () => {
    const { vm } = setup();

    fireEvent.press(screen.getByTestId(reviewsTestIds.markReviewed));
    fireEvent.press(screen.getByTestId(reviewsTestIds.postpone));
    fireEvent.press(screen.getByTestId(reviewsTestIds.openAsset));
    fireEvent.press(screen.getByTestId(reviewsTestIds.queueItem("asset-2")));
    fireEvent.press(screen.getByTestId(reviewsTestIds.settingsButton));

    expect(vm.onReview).toHaveBeenCalledWith("asset-1");
    expect(vm.onPostpone).toHaveBeenCalledWith("asset-1");
    expect(vm.onOpenAsset).toHaveBeenCalledWith("asset-1");
    expect(vm.onOpenAsset).toHaveBeenCalledWith("asset-2");
    expect(vm.onSettings).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show 'never reviewed' WHEN the featured asset has no review yet AND the capacity notice WHEN there are more assets than days", () => {
    const data = makeReviews({ capacityPerDay: 2 });

    if (data.featured) {
      data.featured.lastReview = null;
      data.featured.sinceLastReview = null;
    }

    setup({ data, featured: data.featured });

    expect(hasText("investment.reviews.badge.never")).toBe(true);
    expect(screen.getByTestId(reviewsTestIds.capacityNotice)).toBeOnTheScreen();
  });

  it("SHOULD ask to pick an owner WHILE none is selected", () => {
    setup({ needsOwner: true, ownerId: undefined });

    expect(screen.getByTestId(reviewsTestIds.pickOwner)).toBeOnTheScreen();
    expect(screen.queryByTestId(reviewsTestIds.featured)).toBeNull();
  });

  it("SHOULD offer to turn the reviews on WHEN they are off", () => {
    const data = makeReviews({
      settings: { enabled: false, ownerId: "user-id", windowMonths: 6 },
    });
    const { vm } = setup({ data, isDisabled: true });

    fireEvent.press(
      screen.getAllByText("investment.reviews.empty.action")[0] as never,
    );

    expect(vm.onSettings).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the error with a retry, the loading AND the empty owner", () => {
    const { vm } = setup({ data: undefined, isError: true });

    fireEvent.press(
      screen.getAllByText("investment.reviews.retry")[0] as never,
    );
    expect(vm.onRetry).toHaveBeenCalledTimes(1);

    setup({ data: undefined, isError: false, isLoading: true });
    expect(screen.queryByTestId(reviewsTestIds.featured)).toBeNull();

    setup({ isEmpty: true });
    expect(hasText("investment.reviews.emptyOwner")).toBe(true);
  });

  it("SHOULD show the postpone toast with its undo AND the read-only notice", () => {
    const { vm } = setup({
      readOnlyScope: {
        guard: jest.fn(),
        notifyReadOnly: jest.fn(),
        onToastHide: jest.fn(),
        readOnly: true,
        toastVisible: false,
      },
      toast: { assetId: "asset-1", date: "2026-12-11", name: "HGLG11" },
    });

    fireEvent.press(screen.getByTestId(reviewsTestIds.undo));

    expect(vm.onUndo).toHaveBeenCalledTimes(1);
    expect(hasText("family.archived.banner")).toBe(true);
  });
});
