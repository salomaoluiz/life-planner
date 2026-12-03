import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import useOwners from "@presentation/hooks/useOwners";
import { makeDetail } from "@screens/Investment/mocks/fixtures";
import { makeReview } from "@screens/Investment/Reviews/mocks/fixtures";

import useReviewsSectionViewModel from "./useReviewsSectionViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAssetReviewsUseCase: { execute: jest.fn(), uniqueName: "h" },
  },
}));

const query = new UseQueryFixture<unknown>();
const detail = makeDetail();

beforeEach(() => {
  jest.clearAllMocks();
  query.reset().withData({
    enabled: true,
    items: [makeReview({ id: "r1" })],
    nextCursor: "c2",
    nextReviewOn: "2026-12-10",
  });
  jest.mocked(useQuery).mockImplementation((() => query.build()) as never);
  jest.mocked(useOwners).mockReturnValue({
    data: [
      new OwnerDTO({ id: detail.ownerId, name: "Alice", type: OwnerType.USER }),
    ],
  } as never);
});

describe("useReviewsSectionViewModel", () => {
  it("SHOULD expose the first page, the next date AND open the review modal", () => {
    const { result } = renderHook(() => useReviewsSectionViewModel(detail));

    expect(result.current.visible).toBe(true);
    expect(result.current.items).toHaveLength(1);
    expect(result.current.nextReviewOn).toBe("2026-12-10");
    expect(result.current.canLoadMore).toBe(true);

    act(() => result.current.onReviewNow());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_review",
      {
        assetId: detail.id,
        ownerId: detail.ownerId,
      },
    );
  });

  it("SHOULD append the older pages AND stop at the last one", async () => {
    const { useCases } = jest.requireMock("@application/useCases");
    const { result } = renderHook(() => useReviewsSectionViewModel(detail));

    useCases.getInvestmentAssetReviewsUseCase.execute.mockResolvedValueOnce({
      items: [makeReview({ id: "r2" })],
      nextCursor: null,
    });
    await act(async () => result.current.onLoadMore());

    expect(
      useCases.getInvestmentAssetReviewsUseCase.execute,
    ).toHaveBeenCalledWith({
      assetId: detail.id,
      cursor: "c2",
    });
    expect(result.current.items.map((review) => review.id)).toEqual([
      "r1",
      "r2",
    ]);
    expect(result.current.canLoadMore).toBe(false);

    await act(async () => result.current.onLoadMore());
    expect(
      useCases.getInvestmentAssetReviewsUseCase.execute,
    ).toHaveBeenCalledTimes(1);
  });

  it("SHOULD stay hidden WHILE reviews are off without history AND show the history WHEN there is some", () => {
    query.reset().withData({
      enabled: false,
      items: [],
      nextCursor: null,
      nextReviewOn: null,
    });
    expect(
      renderHook(() => useReviewsSectionViewModel(detail)).result.current
        .visible,
    ).toBe(false);

    query.reset().withData({
      enabled: false,
      items: [makeReview()],
      nextCursor: null,
      nextReviewOn: null,
    });
    expect(
      renderHook(() => useReviewsSectionViewModel(detail)).result.current
        .visible,
    ).toBe(true);

    query.reset();
    expect(
      renderHook(() => useReviewsSectionViewModel(detail)).result.current
        .visible,
    ).toBe(false);
  });
});
