import { router } from "expo-router";

import { act, fireEvent, hasText, render, renderHook, screen } from "@tests";

import useInvestmentOwnerFilter, {
  resetInvestmentOwnerFilter,
} from "@screens/Investment/hooks/useInvestmentOwnerFilter";
import useReviewsSummary from "@screens/Investment/hooks/useReviewsSummary";
import { makeSummary } from "@screens/Investment/Reviews/mocks/fixtures";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import ReviewsCard from "./ReviewsCard";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@screens/Investment/hooks/useReviewsSummary");

beforeEach(() => {
  jest.clearAllMocks();
  resetInvestmentOwnerFilter();
});

describe("ReviewsCard", () => {
  it("SHOULD show the counts AND the asset reviewed longest ago, and open the section", () => {
    jest.mocked(useReviewsSummary).mockReturnValue({
      dueIds: new Set(),
      summary: makeSummary(),
    });

    render(<ReviewsCard />);

    expect(hasText("investment.reviews.overview.title")).toBe(true);
    expect(
      screen.getByText(/investment.reviews.overview.summary/),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(/investment.reviews.overview.longest/),
    ).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(reviewsTestIds.overviewCard));

    expect(router.push).toHaveBeenCalledWith("/investments/reviews");
    expect(useReviewsSummary).toHaveBeenCalledWith(undefined);
  });

  it("SHOULD read the selected owner AND hide while reviews are off", () => {
    jest.mocked(useReviewsSummary).mockReturnValue({
      dueIds: new Set(),
      summary: undefined,
    });

    const { result } = renderHook(() => useInvestmentOwnerFilter());

    act(() => result.current[1]("family-1"));
    render(<ReviewsCard />);

    expect(useReviewsSummary).toHaveBeenCalledWith("family-1");
    expect(screen.queryByTestId(reviewsTestIds.overviewCard)).toBeNull();
  });

  it("SHOULD leave the longest line out WHEN nothing was ever reviewed", () => {
    jest.mocked(useReviewsSummary).mockReturnValue({
      dueIds: new Set(),
      summary: makeSummary({ longestAgo: null }),
    });

    render(<ReviewsCard />);

    expect(
      screen.queryByText(/investment.reviews.overview.longest/),
    ).toBeNull();
  });
});
