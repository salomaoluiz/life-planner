import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeForm } from "@screens/Investment/Matrix/mocks/fixtures";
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
    getInvestmentAssetAnalysisFormUseCase: {
      execute: jest.fn(),
      uniqueName: "f",
    },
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
const form = new UseQueryFixture<unknown>();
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
  form.reset().withData({ groups: [], previous: null });
  mark.reset();
  postpone.reset();
  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ assetId: "asset-1", ownerId: "user-id" });
  jest.mocked(useQuery).mockImplementation(((props: { cacheKey: string[] }) => {
    if (props.cacheKey.includes("review")) {
      return asset.build();
    }
    if (props.cacheKey[1] === "asset-analysis-form") {
      return form.build();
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

  it("SHOULD pre-fill the answers AND the score from the matrix, send the answers AND suggest 0 when failed (spec 142)", () => {
    form.reset().withData(makeForm());

    const { result } = renderHook(() => useReviewModalViewModel());

    expect(result.current.matrix.hasMatrix).toBe(true);
    expect(result.current.matrix.answers).toMatchObject({
      "question-1": "YES",
    });
    expect(result.current.matrix.open).toEqual(["group-1"]);
    expect(result.current.matrix.live.score).toBe(100);
    expect(result.current.scoreText).toBe("100");
    expect(result.current.matrix.suggested).toBe(true);

    act(() => result.current.onAnswer("question-2", "NO"));
    expect(result.current.matrix.live.score).toBe(50);
    expect(result.current.scoreText).toBe("50");

    act(() => result.current.onAnswer("question-2", "NO"));
    expect(result.current.matrix.answers["question-2"]).toBeNull();

    act(() => result.current.onAnswer("question-1", "YES"));
    expect(result.current.matrix.answers["question-1"]).toBeNull();
    expect(result.current.matrix.live.score).toBeNull();
    expect(result.current.scoreText).toBe("80");

    act(() => result.current.onAnswer("question-1", "YES"));
    act(() => result.current.onSave());
    expect(mark.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        answers: [
          { answer: "YES", questionId: "question-1" },
          { answer: null, questionId: "question-2" },
        ],
        score: 100,
      }),
    );

    act(() => result.current.onScoreChange("77"));
    act(() => result.current.onSave());
    expect(mark.value.mutate).toHaveBeenLastCalledWith(
      expect.objectContaining({ score: 77 }),
    );
  });

  it("SHOULD toggle the groups AND open the groups of the asset", () => {
    form.reset().withData(makeForm());

    const { result } = renderHook(() => useReviewModalViewModel());

    act(() => result.current.onToggleGroup("group-1"));
    expect(result.current.matrix.open).toEqual([]);
    act(() => result.current.onToggleGroup("group-1"));
    expect(result.current.matrix.open).toEqual(["group-1"]);

    act(() => result.current.onEditGroups());
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "investment_asset_groups",
      { assetId: "asset-1" },
    );
  });

  it("SHOULD start on the matrix step AND move to the details and back (spec 142)", () => {
    const { result } = renderHook(() => useReviewModalViewModel());

    expect(result.current.step).toBe("matrix");
    act(() => result.current.onContinue());
    expect(result.current.step).toBe("details");
    act(() => result.current.onBackToMatrix());
    expect(result.current.step).toBe("matrix");
  });
});
