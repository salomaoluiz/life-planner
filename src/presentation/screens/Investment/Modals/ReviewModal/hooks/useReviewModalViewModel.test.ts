import { useLocalSearchParams } from "expo-router";

import { act, renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import useWindowSize from "@components/utils/useWindowSize";
import { MatrixAnswersIncomplete } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import UseQueryFixture from "@infrastructure/fetcher/mocks/useQuery.fixture";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import { makeForm } from "@screens/Investment/Matrix/mocks/fixtures";
import { makeDetail } from "@screens/Investment/mocks/fixtures";
import {
  makeReview,
  makeReviewContext,
  makeReviews,
} from "@screens/Investment/Reviews/mocks/fixtures";

import useReviewModalViewModel from "./useReviewModalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@components/utils/useWindowSize", () => ({
  __esModule: true,
  default: jest.fn(() => ({ height: 800, width: 750 })),
}));
jest.mock("@screens/Investment/hooks/invalidateInvestments");
jest.mock("@application/useCases", () => ({
  useCases: {
    getInvestmentAssetAnalysisFormUseCase: {
      execute: jest.fn(),
      uniqueName: "f",
    },
    getInvestmentAssetReviewsUseCase: { execute: jest.fn(), uniqueName: "h" },
    getInvestmentAssetUseCase: { execute: jest.fn(), uniqueName: "a" },
    getInvestmentReviewContextUseCase: { execute: jest.fn(), uniqueName: "c" },
    getInvestmentReviewsUseCase: { execute: jest.fn(), uniqueName: "r" },
    markInvestmentReviewedUseCase: { execute: jest.fn(), uniqueName: "mark" },
    postponeInvestmentReviewUseCase: { execute: jest.fn(), uniqueName: "post" },
  },
}));

const asset = new UseQueryFixture<unknown>();
const history = new UseQueryFixture<unknown>();
const reviews = new UseQueryFixture<unknown>();
const form = new UseQueryFixture<unknown>();
const context = new UseQueryFixture<unknown>();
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
  context.reset().withData(makeReviewContext());
  jest.mocked(useWindowSize).mockReturnValue({ height: 800, width: 750 });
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
    if (props.cacheKey[1] === "review-context") {
      return context.build();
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

  it("SHOULD pre-fill the answers AND score by the balanced rule, block the save while a question is blank AND send every answer (spec 142, 170)", () => {
    form.reset().withData(makeForm());

    const { result } = renderHook(() => useReviewModalViewModel());

    expect(result.current.matrix.hasMatrix).toBe(true);
    expect(result.current.matrix.answers).toMatchObject({
      "question-1": "YES",
    });
    expect(result.current.matrix.open).toEqual(["group-1"]);
    // One Yes of two questions of weight 2: 50 + 50 x 1 / 2.
    expect(result.current.matrix.live.score).toBe(75);
    expect(result.current.matrix.missing).toBe(1);
    expect(result.current.matrix.hintCount).toBe(1);
    expect(result.current.canSave).toBe(false);
    expect(result.current.scoreText).toBe("75");
    expect(result.current.matrix.suggested).toBe(true);
    act(() => result.current.onSave());
    expect(mark.value.mutate).not.toHaveBeenCalled();

    act(() => result.current.onAnswer("question-2", "NO"));
    expect(result.current.matrix.live.score).toBe(50);
    expect(result.current.matrix.missing).toBe(0);
    expect(result.current.canSave).toBe(true);
    expect(result.current.scoreText).toBe("50");

    act(() => result.current.onAnswer("question-2", "NO"));
    expect(result.current.matrix.answers["question-2"]).toBeNull();
    expect(result.current.canSave).toBe(false);

    act(() => result.current.onAnswer("question-1", "YES"));
    expect(result.current.matrix.answers["question-1"]).toBeNull();
    // Nothing answered, a weighted group: the neutral 50.
    expect(result.current.matrix.live.score).toBe(50);
    expect(result.current.scoreText).toBe("50");

    act(() => result.current.onAnswer("question-1", "YES"));
    act(() => result.current.onAnswer("question-2", "UNKNOWN"));
    act(() => result.current.onSave());
    expect(mark.value.mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        answers: [
          { answer: "YES", questionId: "question-1" },
          { answer: "UNKNOWN", questionId: "question-2" },
        ],
        score: 75,
      }),
    );

    act(() => result.current.onScoreChange("77"));
    act(() => result.current.onSave());
    expect(mark.value.mutate).toHaveBeenLastCalledWith(
      expect.objectContaining({ score: 77 }),
    );
  });

  it("SHOULD open the group of the first blank question AND ask for the focus on every press (spec 170 FR 13)", () => {
    form.reset().withData(makeForm());

    const { result } = renderHook(() => useReviewModalViewModel());

    act(() => result.current.onToggleGroup("group-1"));
    expect(result.current.matrix.open).toEqual([]);

    act(() => result.current.onNextBlank());
    expect(result.current.matrix.open).toEqual(["group-1"]);
    expect(result.current.matrix.focus).toEqual({
      questionId: "question-2",
      token: 1,
    });

    act(() => result.current.onNextBlank());
    expect(result.current.matrix.open).toEqual(["group-1"]);
    expect(result.current.matrix.focus?.token).toBe(2);

    act(() => result.current.onAnswer("question-2", "YES"));
    act(() => result.current.onNextBlank());
    expect(result.current.matrix.focus?.token).toBe(2);
  });

  it("SHOULD keep the hint AND read the form again WHEN the API says answers are missing (spec 170 FR 10)", () => {
    form.reset().withData(makeForm());
    mark.value.error = new MatrixAnswersIncomplete([
      "question-2",
      "question-3",
    ]);

    const { result } = renderHook(() => useReviewModalViewModel());

    act(() => result.current.onAnswer("question-2", "YES"));

    expect(result.current.failure).toBeUndefined();
    expect(result.current.matrix.hintCount).toBe(2);
    expect(form.value.refetch).toHaveBeenCalled();
  });

  it("SHOULD flag the delta WHEN the previous review is older than the new rule", () => {
    form.reset().withData(makeForm());

    const { result } = renderHook(() => useReviewModalViewModel());

    expect(result.current.matrix.ruleChanged).toBe(true);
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

  describe("support panel (spec 170)", () => {
    it("SHOULD not read the numbers WHEN the asset has no matrix, AND show the loading until they arrive", () => {
      const { result } = renderHook(() => useReviewModalViewModel());

      expect(result.current.panel.isLoading).toBe(false);

      form.reset().withData(makeForm());
      context.reset();
      expect(
        renderHook(() => useReviewModalViewModel()).result.current.panel
          .isLoading,
      ).toBe(true);
    });

    it("SHOULD expose the numbers, the error with a retry AND the three-column switch", () => {
      form.reset().withData(makeForm());
      const first = renderHook(() => useReviewModalViewModel());

      expect(first.result.current.panel.data).toBeDefined();
      expect(first.result.current.threeColumns).toBe(false);

      jest.mocked(useWindowSize).mockReturnValue({ height: 900, width: 1440 });
      expect(
        renderHook(() => useReviewModalViewModel()).result.current.threeColumns,
      ).toBe(true);

      context.reset().withError();
      const failed = renderHook(() => useReviewModalViewModel());

      expect(failed.result.current.panel.isError).toBe(true);
      act(() => failed.result.current.panel.onRetry());
      expect(context.value.refetch).toHaveBeenCalled();
    });

    it("SHOULD open the limits, the data sheet, the sector dialog AND fold the panel", () => {
      form.reset().withData(makeForm());
      const { result } = renderHook(() => useReviewModalViewModel());

      act(() => result.current.panel.onAdjustLimits());
      expect(modalNavigation.openModal).toHaveBeenCalledWith(
        "investment_allocation_targets",
        { ownerId: "user-id" },
      );

      act(() => result.current.panel.onSheetOpen());
      expect(result.current.panel.sheetOpen).toBe(true);
      act(() => result.current.panel.onSheetClose());
      expect(result.current.panel.sheetOpen).toBe(false);

      act(() => result.current.panel.onSectorOpen());
      expect(result.current.panel.sectorOpen).toBe(true);
      expect(result.current.panel.sectorAsset).toMatchObject({
        id: "asset-1",
        sector: "Test banks",
        sectorSource: "AUTO",
      });
      act(() => result.current.panel.onSectorClose());
      expect(result.current.panel.sectorOpen).toBe(false);

      act(() => result.current.panel.onToggle());
      expect(result.current.panel.hidden).toBe(true);
    });
  });
});
