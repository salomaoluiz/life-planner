import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { InvestmentAssetDetail } from "@domain/entities/investment/InvestmentEntities";
import {
  InvestmentAssetReviews,
  InvestmentReviews,
} from "@domain/entities/investment/ReviewEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import {
  addDays,
  localToday,
  windowDays,
} from "@screens/Investment/Reviews/models/reviewsModel";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export const REVIEW_NOTE_MAX = 1000;
const NEAR_END_RATIO = 0.85;

export type ReviewModalVM = ReturnType<typeof useReviewModalViewModel>;

export default useReviewModalViewModel;

// Spec 141 FR 15-16 and the "Mark as reviewed" artboards: the snapshot that will be saved on the left, the note, the
// score and the range of the next date on the right; "Postpone 7 days" sits in the footer.
function useReviewModalViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{ assetId: string; ownerId: string }>();
  const [note, setNote] = useState("");
  const [scoreText, setScoreText] = useState<string>();

  const asset = useQuery<InvestmentAssetDetail>({
    cacheKey: [...investmentKeys.asset(params.assetId), "review"],
    fetch: async () =>
      useCases.getInvestmentAssetUseCase.execute(params.assetId),
  });
  const history = useQuery<InvestmentAssetReviews>({
    cacheKey: investmentKeys.assetReviews(params.assetId),
    fetch: async () =>
      useCases.getInvestmentAssetReviewsUseCase.execute({
        assetId: params.assetId,
      }),
  });
  const reviews = useQuery<InvestmentReviews>({
    cacheKey: investmentKeys.reviews(params.ownerId),
    enabled: !!params.ownerId,
    fetch: async () =>
      useCases.getInvestmentReviewsUseCase.execute({
        ownerId: params.ownerId,
      }),
  });
  const mark = useMutation({
    cacheKey: [useCases.markInvestmentReviewedUseCase.uniqueName],
    fetch: useCases.markInvestmentReviewedUseCase.execute,
  });
  const postpone = useMutation({
    cacheKey: [useCases.postponeInvestmentReviewUseCase.uniqueName],
    fetch: useCases.postponeInvestmentReviewUseCase.execute,
  });

  useEffect(() => {
    if (mark.status === "success" || postpone.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [mark.status, postpone.status]);

  const today = localToday();
  const months = reviews.data?.settings.windowMonths ?? 6;
  const window = windowDays(today, months);
  const detail = asset.data;
  const last = history.data?.items[0];
  const typedScore =
    scoreText ?? String(detail?.score ?? last?.snapshot.score ?? "");
  const score = typedScore.trim() === "" ? null : Number(typedScore);
  const scoreInvalid =
    score !== null && (!Number.isInteger(score) || score < 0 || score > 100);
  const canSave = note.length <= REVIEW_NOTE_MAX && !scoreInvalid;
  const failure = getInvestmentErrorMessage(mark.error ?? postpone.error);

  return {
    canSave,
    detail,
    failure,
    isLoading: asset.isFetching && !detail,
    isNotFound: !!asset.error && !detail,
    isPostponing: postpone.isFetching,
    isSaving: mark.isFetching,
    last,
    nextFrom: addDays(today, Math.ceil(NEAR_END_RATIO * window)),
    nextTo: addDays(today, window),
    note,
    onClose: closeModal,
    onNoteChange: setNote,
    onPostpone: () => postpone.mutate({ assetId: params.assetId }),
    onSave: () => {
      if (!canSave) {
        return;
      }

      mark.mutate({
        assetId: params.assetId,
        note: note.trim() === "" ? null : note,
        score: scoreText === undefined ? undefined : score,
      });
    },
    onScoreChange: setScoreText,
    scoreInvalid,
    scoreText: typedScore,
  };
}
