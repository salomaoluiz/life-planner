import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeDetail } from "@screens/Investment/mocks/fixtures";
import {
  makeReview,
  makeReviews,
} from "@screens/Investment/Reviews/mocks/fixtures";

import useReviewModalViewModel from "./useReviewModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAssetReviewsUseCase: { execute: jest.fn(), uniqueName: "h" },
    getInvestmentAssetUseCase: { execute: jest.fn(), uniqueName: "a" },
    getInvestmentReviewsUseCase: { execute: jest.fn(), uniqueName: "r" },
    markInvestmentReviewedUseCase: { execute: jest.fn(), uniqueName: "mark" },
    postponeInvestmentReviewUseCase: { execute: jest.fn(), uniqueName: "post" },
  },
}));

const asset = new UseQueryFixture<unknown>();
const history = new UseQueryFixture<unknown>();
const reviews = new UseQueryFixture<unknown>();
const mark = new UseMutationFixture();
const postpone = new UseMutationFixture();

beforeEach(() => {
  jest.clearAllMocks();
  asset.reset().withData(makeDetail());
  history.reset().withData({
    enabled: true,
    items: [makeReview()],
    nextCursor: null,
    nextReviewOn: "2026-11-30",
  });
  reviews.reset().withData(makeReviews());
  mark.reset();
  postpone.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ assetId: "asset-1", ownerId: "user-id" });
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey.includes("review")) {
      return asset.build();
    }

    return props.cacheKey[1] === "asset-reviews"
      ? history.build()
      : reviews.build();
  }) as never);
  jest
    .mocked(useMutation)
    .mockImplementation(((props: { cacheKey: string[] }) =>
      props.cacheKey[0] === "mark" ? mark.build() : postpone.build()) as never);
});

describe("useReviewModalViewModel", () => {
  it("SHOULD read the asset AND the last review AND compute the range of the next date", () => {
    const { result } = renderHook(() => useReviewModalViewModel());

    expect(result.current.detail).toBeDefined();
    expect(result.current.last?.note).toBe("Vacancy went up.");
    expect(result.current.nextFrom < result.current.nextTo).toBe(true);
    expect(result.current.scoreText).toBe("80");
    expect(result.current.canSave).toBe(true);
  });

  it("SHOULD save the note and leave the score out WHEN it was not typed", () => {
    const { result } = renderHook(() => useReviewModalViewModel());

    act(() => result.current.onNoteChange("  Still fine.  "));
    act(() => result.current.onSave());

    expect(mark.value.mutate).toHaveBeenCalledWith({
      assetId: "asset-1",
      note: "  Still fine.  ",
      score: undefined,
    });
  });

  it("SHOULD send the typed score, null for an empty one AND null for an empty note", () => {
    const { result } = renderHook(() => useReviewModalViewModel());

    act(() => result.current.onScoreChange("90"));
    act(() => result.current.onSave());
    expect(mark.value.mutate).toHaveBeenLastCalledWith({
      assetId: "asset-1",
      note: null,
      score: 90,
    });

    act(() => result.current.onScoreChange(""));
    act(() => result.current.onSave());
    expect(mark.value.mutate).toHaveBeenLastCalledWith(
      expect.objectContaining({ score: null }),
    );
  });

  it("SHOULD block the save for a score out of range OR a note over 1000 characters", () => {
    const { result } = renderHook(() => useReviewModalViewModel());

    act(() => result.current.onScoreChange("101"));
    expect(result.current.scoreInvalid).toBe(true);
    expect(result.current.canSave).toBe(false);
    act(() => result.current.onSave());
    expect(mark.value.mutate).not.toHaveBeenCalled();

    act(() => result.current.onScoreChange("50"));
    act(() => result.current.onNoteChange("x".repeat(1001)));
    expect(result.current.canSave).toBe(false);
  });

  it("SHOULD postpone from the footer AND close after a successful write", () => {
    const { rerender, result } = renderHook(() => useReviewModalViewModel());

    act(() => result.current.onPostpone());
    expect(postpone.value.mutate).toHaveBeenCalledWith({ assetId: "asset-1" });

    mark.value.status = "success";
    rerender({});

    expect(invalidateInvestments).toHaveBeenCalled();
    expect(modalNavigation.closeModal).toHaveBeenCalled();
  });

  it("SHOULD flag the loading AND the not found states", () => {
    asset.reset();
    asset.value.isFetching = true;
    expect(
      renderHook(() => useReviewModalViewModel()).result.current.isLoading,
    ).toBe(true);

    asset.reset().withError();
    expect(
      renderHook(() => useReviewModalViewModel()).result.current.isNotFound,
    ).toBe(true);
  });
});
