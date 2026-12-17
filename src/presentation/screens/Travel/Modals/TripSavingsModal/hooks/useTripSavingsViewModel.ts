import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { TripBudgetResult } from "@domain/entities/travel/TripBudgetEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  SavingsGoalResult,
  SavingsSourceCandidates,
  SavingsSourceKind,
} from "@domain/entities/travel/TripSavingsEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { formatWholeReais } from "@screens/Travel/models/ideaModel";
import {
  formFromGoal,
  formProblem,
  MAX_SOURCES,
  previewOf,
  SavingsFormProblem,
  SavingsFormSource,
  SavingsFormState,
  toSaveSources,
} from "@screens/Travel/models/savingsModel";
import { localToday } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

export type TripSavingsVM = ReturnType<typeof useTripSavingsViewModel>;

export default useTripSavingsViewModel;

function problemCode(problem: SavingsFormProblem): string {
  if (problem === "deadline") {
    return "SAVINGS_DEADLINE_AFTER_START";
  }

  return problem === "target"
    ? "SAVINGS_TARGET_REQUIRED"
    : "SAVINGS_TOO_MANY_SOURCES";
}

// Spec 161 section 8: the fields and the sources on the left, the preview and the amount per month on the right. The
// preview uses the figures of the last read plus the edited fields; the server recomputes on save.
function useTripSavingsViewModel() {
  const { id } = useLocalSearchParams<{ id: string; ownerId: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const today = localToday();
  const [form, setForm] = useState<SavingsFormState>();
  const [picking, setPicking] = useState<SavingsSourceKind>();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const goalQuery = useQuery<SavingsGoalResult>({
    cacheKey: travelKeys.savingsGoal(id, today),
    fetch: async () => useCases.getSavingsGoalUseCase.execute({ id, today }),
  });
  const budgetQuery = useQuery<TripBudgetResult>({
    cacheKey: travelKeys.budget(id),
    fetch: async () => useCases.getTripBudgetUseCase.execute({ id, today }),
  });
  const candidatesQuery = useQuery<SavingsSourceCandidates>({
    cacheKey: travelKeys.savingsCandidates(id),
    enabled: !!picking,
    fetch: async () =>
      useCases.getSavingsCandidatesUseCase.execute({ id, today }),
  });
  const save = useMutation({
    cacheKey: [useCases.saveSavingsGoalUseCase.uniqueName],
    fetch: useCases.saveSavingsGoalUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteSavingsGoalUseCase.uniqueName],
    fetch: useCases.deleteSavingsGoalUseCase.execute,
  });

  const trip = tripQuery.data;
  const goal = goalQuery.data?.goal ?? null;
  const budgetTotal = budgetQuery.data
    ? (budgetQuery.data.budget?.total.amount ?? null)
    : undefined;
  const ready = !!trip && !!goalQuery.data && budgetTotal !== undefined;

  // The form starts from the stored goal, once.
  useEffect(() => {
    if (!form && trip && goalQuery.data && budgetTotal !== undefined) {
      setForm(
        formFromGoal(goalQuery.data.goal, {
          budgetTotal,
          startDate: trip.startDate ?? "",
        }),
      );
    }
  }, [form, trip, goalQuery.data, budgetTotal]);

  useEffect(() => {
    if (save.status === "success" || remove.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [save.status, remove.status]);

  const state: SavingsFormState = form ?? {
    deadline: "",
    followBudget: false,
    sources: [],
    targetCents: 0,
  };
  const budget = budgetTotal ?? null;
  const problem = trip
    ? formProblem(state, trip.startDate ?? "", budget)
    : undefined;
  const failure = save.error ?? remove.error;
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused
        ? (`travel.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.savings.errors.generic";
  }

  function update(next: SavingsFormState) {
    setForm(next);
  }

  function addSource(source: SavingsFormSource) {
    if (
      state.sources.length >= MAX_SOURCES ||
      state.sources.some((item) => item.id === source.id)
    ) {
      return;
    }

    update({ ...state, sources: [...state.sources, source] });
    // The list of sources comes back with the new one in it.
    setPicking(undefined);
  }

  const used = new Set(state.sources.map((source) => source.id));

  return {
    accountCandidates: (candidatesQuery.data?.accounts ?? []).filter(
      (item) => !used.has(item.id),
    ),
    assetCandidates: (candidatesQuery.data?.assets ?? []).filter(
      (item) => !used.has(item.id),
    ),
    budgetTotal: budget,
    canDelete: !!goal,
    confirmingDelete,
    deadline: state.deadline,
    errorKey:
      attempted && problem
        ? (`travel.savings.errors.${problemCode(problem)}` as TranslationKeys)
        : undefined,
    failureKey,
    followBudget: state.followBudget,
    ideaEstimateText: trip?.estimate
      ? formatWholeReais(trip.estimate.total, getLocale().languageTag)
      : undefined,
    isLoading: !form && !(goalQuery.error && !goalQuery.data),
    isLoadingCandidates: candidatesQuery.isFetching && !candidatesQuery.data,
    isNotFound: !!goalQuery.error && !form,
    isRemoving: remove.status === "pending",
    isSaving: save.status === "pending",
    languageTag: getLocale().languageTag,
    maxSources: state.sources.length >= MAX_SOURCES,
    onAddAccount: (accountId: string) => {
      const item = candidatesQuery.data?.accounts.find(
        (account) => account.id === accountId,
      );

      if (item) {
        addSource({
          cap: null,
          detail: item.type,
          id: item.id,
          kind: "ACCOUNT",
          name: item.name,
          rateMissing: false,
          value: item.currency === "BRL" ? item.balance : 0,
        });
      }
    },
    onAddAsset: (assetId: string) => {
      const item = candidatesQuery.data?.assets.find(
        (asset) => asset.id === assetId,
      );

      if (item) {
        addSource({
          cap: null,
          detail: item.assetClass,
          id: item.id,
          kind: "ASSET",
          name: item.name,
          rateMissing: false,
          value: item.value,
        });
      }
    },
    onCapChange: (sourceId: string, cents: number) =>
      update({
        ...state,
        sources: state.sources.map((source) =>
          source.id === sourceId
            ? { ...source, cap: cents > 0 ? cents : null }
            : source,
        ),
      }),
    onClose: closeModal,
    onDeadlineChange: (date?: Date) => {
      if (date) {
        update({ ...state, deadline: toIsoDay(date) });
      }
    },
    onDeleteCancel: () => setConfirmingDelete(false),
    onDeleteConfirm: () => remove.mutate(id),
    onDeleteRequest: () => setConfirmingDelete(true),
    onFollowToggle: () => {
      if (budget !== null) {
        update({ ...state, followBudget: !state.followBudget });
      }
    },
    onPick: (kind?: SavingsSourceKind) => setPicking(kind),
    onSave: () => {
      setAttempted(true);
      if (problem) {
        return;
      }
      save.mutate({
        deadline: state.deadline,
        followBudget: state.followBudget,
        id,
        sources: toSaveSources(state),
        targetAmount: state.followBudget ? null : state.targetCents,
        today,
      });
    },
    onSourceRemove: (sourceId: string) =>
      update({
        ...state,
        sources: state.sources.filter((source) => source.id !== sourceId),
      }),
    onTargetChange: (cents: number) => update({ ...state, targetCents: cents }),
    // Spec 164 FR 16: "Use" only fills the target field with the idea estimate; nothing is saved until the user saves.
    onUseIdeaEstimate: () => {
      const total = trip?.estimate?.total;

      if (total) {
        update({ ...state, followBudget: false, targetCents: total });
      }
    },
    picking,
    preview: previewOf(state, {
      alreadyPaid: goal?.alreadyPaid ?? 0,
      budgetTotal: budget,
      today,
    }),
    ready,
    sources: state.sources,
    startDate: trip?.startDate,
    targetCents: state.followBudget ? (budget ?? 0) : state.targetCents,
    tripName: trip?.name ?? "",
  };
}
