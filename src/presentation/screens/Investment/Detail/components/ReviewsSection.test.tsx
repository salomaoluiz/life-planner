import { fireEvent, hasText, render, screen } from "@tests";

import { makeDetail } from "@screens/Investment/mocks/fixtures";
import { makeReview } from "@screens/Investment/Reviews/mocks/fixtures";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import { ReviewsSectionVM, useReviewsSectionViewModel } from "../hooks";
import ReviewsSection from "./ReviewsSection";

jest.mock("../hooks");

function setup(overrides: Partial<ReviewsSectionVM> = {}) {
  const vm: ReviewsSectionVM = {
    canLoadMore: true,
    enabled: true,
    isLoadingMore: false,
    items: [makeReview({ id: "r1" }), makeReview({ id: "r2", note: null })],
    nextReviewOn: "2026-12-10",
    onLoadMore: jest.fn(),
    onReviewNow: jest.fn(),
    readOnly: false,
    visible: true,
    ...overrides,
  };

  jest.mocked(useReviewsSectionViewModel).mockReturnValue(vm);

  return { vm, ...render(<ReviewsSection asset={makeDetail()} />) };
}

describe("ReviewsSection", () => {
  it("SHOULD show the next date, the history AND call review now AND load more", () => {
    const { vm } = setup();

    expect(
      screen.getByText(/investment.reviews.detail.next/),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(reviewsTestIds.detailHistory("r1")),
    ).toBeOnTheScreen();
    expect(hasText("Vacancy went up.")).toBe(true);

    fireEvent.press(screen.getByTestId(reviewsTestIds.detailReviewNow));
    fireEvent.press(screen.getByTestId(reviewsTestIds.detailLoadMore));

    expect(vm.onReviewNow).toHaveBeenCalledTimes(1);
    expect(vm.onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("SHOULD hide the actions WHEN the family is archived OR reviews are off, AND say there is no review yet", () => {
    setup({
      canLoadMore: false,
      enabled: false,
      items: [],
      nextReviewOn: null,
    });

    expect(hasText("investment.reviews.detail.noNext")).toBe(true);
    expect(hasText("investment.reviews.detail.empty")).toBe(true);
    expect(screen.queryByTestId(reviewsTestIds.detailReviewNow)).toBeNull();
    expect(screen.queryByTestId(reviewsTestIds.detailLoadMore)).toBeNull();
  });

  it("SHOULD render nothing WHILE it is not visible", () => {
    setup({ visible: false });

    expect(screen.queryByTestId(reviewsTestIds.detailBlock)).toBeNull();
  });
});
