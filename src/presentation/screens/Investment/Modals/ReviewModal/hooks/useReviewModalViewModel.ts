import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import useWindowSize from "@components/utils/useWindowSize";
import { MatrixAnswersIncomplete } from "@domain/entities/errors";
import { InvestmentAssetDetail } from "@domain/entities/investment/InvestmentEntities";
import {
  MatrixAnswer,
  MatrixForm,
} from "@domain/entities/investment/MatrixEntities";
import {
  InvestmentAssetReviews,
  InvestmentReviewContext,
  InvestmentReviews,
} from "@domain/entities/investment/ReviewEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateInvestments from "@screens/Investment/hooks/invalidateInvestments";
import {
  computeLiveMatrix,
  firstBlankQuestion,
  MATRIX_RULE_CHANGED_ON,
  MatrixAnswers,
  pickAnswers,
  toggleAnswer,
} from "@screens/Investment/models/matrixScore";
import {
  addDays,
  localToday,
  windowDays,
} from "@screens/Investment/Reviews/models/reviewsModel";
import getInvestmentErrorMessage from "@screens/Investment/utils/investmentErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export const REVIEW_NOTE_MAX = 1000;
// Spec 170 FR 16: below this window width the panel joins the right column instead of having a column of its own.
export const THREE_COLUMNS_MIN_WIDTH = 1200;
const NEAR_END_RATIO = 0.85;

export type ReviewModalVM = ReturnType<typeof useReviewModalViewModel>;

export default useReviewModalViewModel;

// Spec 141 FR 15-16 and the "Mark as reviewed" artboards: the snapshot that will be saved on the left, the note, the
// score and the range of the next date on the right; "Postpone 7 days" sits in the footer.
function useReviewModalViewModel() {
  const { closeModal, openModal } = useModalNavigation();
  const params = useLocalSearchParams<{ assetId: string; ownerId: string }>();
  const [note, setNote] = useState("");
  const [scoreText, setScoreText] = useState<string>();
  const [answers, setAnswers] = useState<MatrixAnswers>();
  const [openGroups, setOpenGroups] = useState<string[]>();
  const [step, setStep] = useState<"details" | "matrix">("matrix");
  // Spec 170: the question the "next blank" shortcut points at (the token makes a second press focus again), the
  // collapsed panel of the narrow web layout, the mobile "Data" sheet and the sector dialog.
  const [focus, setFocus] = useState<{ questionId: string; token: number }>();
  const [panelHidden, setPanelHidden] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sectorOpen, setSectorOpen] = useState(false);
  const windowWidth = useWindowSize().width;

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
  const form = useQuery<MatrixForm>({
    cacheKey: investmentKeys.assetAnalysisForm(params.assetId),
    fetch: async () =>
      useCases.getInvestmentAssetAnalysisFormUseCase.execute(params.assetId),
  });
  const mark = useMutation({
    cacheKey: [useCases.markInvestmentReviewedUseCase.uniqueName],
    fetch: useCases.markInvestmentReviewedUseCase.execute,
  });
  const postpone = useMutation({
    cacheKey: [useCases.postponeInvestmentReviewUseCase.uniqueName],
    fetch: useCases.postponeInvestmentReviewUseCase.execute,
  });

  const today = localToday();

  useEffect(() => {
    if (mark.status === "success" || postpone.status === "success") {
      void invalidateInvestments();
      closeModal();
    }
  }, [mark.status, postpone.status]);

  const matrixGroups = form.data?.groups ?? [];
  const hasMatrix = matrixGroups.length > 0;
  // Spec 170 FR 16-21: the numbers of the panel, an independent query so the matrix never waits for it.
  const context = useQuery<InvestmentReviewContext>({
    cacheKey: investmentKeys.reviewContext(params.assetId),
    enabled: hasMatrix,
    fetch: async () =>
      useCases.getInvestmentReviewContextUseCase.execute({
        assetId: params.assetId,
        today,
      }),
  });
  // FR 18: the form starts from the previous answers; what the user touched wins.
  const current = useMemo<MatrixAnswers>(() => {
    const base: MatrixAnswers = {};

    matrixGroups.forEach((group) =>
      group.questions.forEach((question) => {
        base[question.id] = question.previousAnswer;
      }),
    );

    return { ...base, ...answers };
  }, [form.data, answers]);
  const live = useMemo(
    () => computeLiveMatrix(matrixGroups, current),
    [form.data, current],
  );
  const open = openGroups ?? matrixGroups.slice(0, 1).map((group) => group.id);
  const suggested =
    hasMatrix && live.score !== null ? String(live.score) : undefined;
  const months = reviews.data?.settings.windowMonths ?? 6;
  const window = windowDays(today, months);
  const detail = asset.data;
  const last = history.data?.items[0];
  const typedScore =
    scoreText ??
    suggested ??
    String(detail?.score ?? last?.snapshot.score ?? "");
  const score = typedScore.trim() === "" ? null : Number(typedScore);
  const scoreInvalid =
    score !== null && (!Number.isInteger(score) || score < 0 || score > 100);
  // Spec 170 FR 14: every question needs an answer ("Don't know" counts) before the review can be saved.
  const missing = hasMatrix ? live.blank : 0;
  const canSave =
    note.length <= REVIEW_NOTE_MAX && !scoreInvalid && missing === 0;
  // The API refused the answers (422): the hint stays and the form is read again for questions added meanwhile.
  const refused =
    mark.error instanceof MatrixAnswersIncomplete ? mark.error : undefined;
  const failure = refused
    ? undefined
    : getInvestmentErrorMessage(mark.error ?? postpone.error);
  const previousReview = form.data?.previous ?? null;

  useEffect(() => {
    if (refused) {
      void form.refetch();
    }
  }, [refused]);

  function openGroup(groupId: string) {
    setOpenGroups((current) => {
      const base = current ?? open;

      return base.includes(groupId) ? base : [...base, groupId];
    });
  }

  return {
    canSave,
    detail,
    failure,
    isLoading: asset.isFetching && !detail,
    isNotFound: !!asset.error && !detail,
    isPostponing: postpone.isFetching,
    isSaving: mark.isFetching,
    last,
    matrix: {
      answers: current,
      focus,
      groups: matrixGroups,
      hasMatrix,
      // The count the hint line shows: the blanks on screen, or the ones the API still reports.
      hintCount: missing > 0 ? missing : (refused?.missing.length ?? 0),
      isLoading: !form.data && form.status !== "error",
      live,
      missing,
      open,
      previous: previousReview,
      // Spec 170 section 13: the delta against a review scored with the old rule gets a one-line warning.
      ruleChanged:
        !!previousReview && previousReview.reviewedOn < MATRIX_RULE_CHANGED_ON,
      suggested: suggested !== undefined && scoreText === undefined,
    },
    nextFrom: addDays(today, Math.ceil(NEAR_END_RATIO * window)),
    nextTo: addDays(today, window),
    note,
    onAnswer: (questionId: string, answer: MatrixAnswer) =>
      setAnswers((previous) => ({
        ...previous,
        [questionId]: toggleAnswer(current[questionId] ?? null, answer),
      })),
    onBackToMatrix: () => setStep("matrix"),
    onClose: closeModal,
    onContinue: () => setStep("details"),
    onEditGroups: () =>
      openModal("investment_asset_groups", { assetId: params.assetId }),
    // Spec 170 FR 13: opens the group of the first blank question and asks the control to take the focus.
    onNextBlank: () => {
      const target = firstBlankQuestion(matrixGroups, current);

      if (!target) {
        return;
      }

      setStep("matrix");
      openGroup(target.groupId);
      setFocus((previousFocus) => ({
        questionId: target.questionId,
        token: (previousFocus?.token ?? 0) + 1,
      }));
    },
    onNoteChange: setNote,
    onPostpone: () => postpone.mutate({ assetId: params.assetId }),
    onSave: () => {
      if (!canSave) {
        return;
      }

      mark.mutate({
        answers: hasMatrix ? pickAnswers(current) : undefined,
        assetId: params.assetId,
        note: note.trim() === "" ? null : note,
        score:
          scoreText === undefined && suggested === undefined
            ? undefined
            : score,
      });
    },
    onScoreChange: setScoreText,
    onToggleGroup: (groupId: string) =>
      setOpenGroups(
        open.includes(groupId)
          ? open.filter((id) => id !== groupId)
          : [...open, groupId],
      ),
    panel: {
      data: context.data,
      hidden: panelHidden,
      isError: !!context.error && !context.data,
      isLoading: hasMatrix && !context.data && !context.error,
      onAdjustLimits: () =>
        openModal("investment_allocation_targets", {
          ownerId: params.ownerId,
        }),
      onRetry: () => void context.refetch(),
      onSectorClose: () => setSectorOpen(false),
      onSectorOpen: () => setSectorOpen(true),
      onSheetClose: () => setSheetOpen(false),
      onSheetOpen: () => setSheetOpen(true),
      onToggle: () => setPanelHidden((value) => !value),
      sectorAsset: detail
        ? {
            assetClass: detail.assetClass,
            id: detail.id,
            name: detail.name,
            sector: context.data?.sector.name ?? detail.sector ?? null,
            sectorSource:
              context.data?.sector.source ?? detail.sectorSource ?? null,
            ticker: detail.ticker,
          }
        : undefined,
      sectorOpen,
      sheetOpen,
      today,
    },
    scoreInvalid,
    scoreText: typedScore,
    step,
    threeColumns: windowWidth >= THREE_COLUMNS_MIN_WIDTH,
  };
}
