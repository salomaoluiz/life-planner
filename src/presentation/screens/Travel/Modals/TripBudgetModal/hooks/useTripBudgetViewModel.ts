import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import CategoryDTO from "@application/dto/financial/CategoryDTO";
import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { CategoryType } from "@domain/entities/financial/CategoryEntity";
import {
  BudgetCategory,
  BudgetSuggestions,
  TripBudgetResult,
} from "@domain/entities/travel/TripBudgetEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import { toBudgetCategory } from "@presentation/utils/budgetCategory";
import { toTreeNodes } from "@presentation/utils/categoryTreeNodes";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  addLine,
  BudgetFormState,
  formDailyTotal,
  formError,
  formFromResult,
  formTotal,
  moveLine,
  perDayOf,
  removeLine,
  setLineAmount,
  setLineDaily,
  toSaveLines,
} from "@screens/Travel/models/budgetModel";
import { formatWholeReais } from "@screens/Travel/models/ideaModel";
import { durationDays, localToday } from "@screens/Travel/models/tripDates";

export type TripBudgetVM = ReturnType<typeof useTripBudgetViewModel>;

export default useTripBudgetViewModel;

// Spec 146 section 8: the lines on the right, "add a category" and the suggestions on the left. Saving replaces the whole
// budget; "Remove budget" asks first.
function useTripBudgetViewModel() {
  // The owner of the trip comes in the URL, so the category picker does not wait for the trip.
  const { id, ownerId } = useLocalSearchParams<{
    id: string;
    ownerId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const today = localToday();
  const [form, setForm] = useState<BudgetFormState>();
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [attempted, setAttempted] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const trip = tripQuery.data;
  const budgetQuery = useQuery<TripBudgetResult>({
    cacheKey: travelKeys.budget(id),
    fetch: async () => useCases.getTripBudgetUseCase.execute({ id, today }),
  });
  const suggestionsQuery = useQuery<BudgetSuggestions>({
    cacheKey: travelKeys.budgetSuggestions(id),
    fetch: async () => useCases.getBudgetSuggestionsUseCase.execute(id),
  });
  const categoriesQuery = useQuery<CategoryDTO[]>({
    cacheKey: travelKeys.budgetCategories(ownerId ?? ""),
    enabled: !!ownerId,
    fetch: async () =>
      useCases.getFinancialCategoriesUseCase.execute([ownerId as string]),
  });
  const save = useMutation({
    cacheKey: [useCases.saveTripBudgetUseCase.uniqueName],
    fetch: useCases.saveTripBudgetUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteTripBudgetUseCase.uniqueName],
    fetch: useCases.deleteTripBudgetUseCase.execute,
  });

  // The form starts from the stored budget, once.
  useEffect(() => {
    if (!form && budgetQuery.data) {
      setForm(formFromResult(budgetQuery.data));
    }
  }, [form, budgetQuery.data]);

  useEffect(() => {
    if (save.status === "success" || remove.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [save.status, remove.status]);

  const state: BudgetFormState = form ?? {
    lines: [],
    otherAmount: null,
    otherInDaily: true,
  };
  const categories = useMemo(
    () =>
      (categoriesQuery.data ?? []).filter(
        (category) =>
          category.type === CategoryType.EXPENSE &&
          category.status !== "ARCHIVED",
      ),
    [categoriesQuery.data],
  );
  const used = new Set(state.lines.map((line) => line.categoryId));
  const lookups = new Map(
    (suggestionsQuery.data?.categories ?? []).map((item) => [item.id, item]),
  );

  function chips(ids: string[] | undefined): BudgetCategory[] {
    return (ids ?? [])
      .filter((categoryId) => !used.has(categoryId))
      .flatMap((categoryId) => lookups.get(categoryId) ?? []);
  }

  const tripDays = trip ? durationDays(trip) : 0;
  const problem = formError(state);
  const failure = save.error ?? remove.error;
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused
        ? (`travel.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.budget.errors.generic";
  }

  function update(next: BudgetFormState) {
    setForm(next);
  }

  return {
    attempted,
    canRemove: !!budgetQuery.data?.budget,
    categoryNodes: toTreeNodes(categories),
    confirmingRemove,
    currency: trip?.currency ?? undefined,
    // Spec 147 FR 5: the daily amount and what it gives per day of the trip.
    dailyPerDay: perDayOf(formDailyTotal(state), tripDays),
    dailyTotal: formDailyTotal(state),
    errorKey:
      problem && attempted
        ? (`travel.budget.errors.${problem === "empty" ? "empty" : "notAllowed"}` as const)
        : undefined,
    failureKey,
    // Spec 164 FR 16: the estimate kept from the idea is a reference next to the budget total; it is never applied.
    ideaEstimateText: trip?.estimate
      ? formatWholeReais(trip.estimate.total, getLocale().languageTag)
      : undefined,
    isLoading: !form && (budgetQuery.isFetching || tripQuery.isFetching),
    isNotFound: !!budgetQuery.error && !form,
    isRemoving: remove.status === "pending",
    isSaving: save.status === "pending",
    languageTag: getLocale().languageTag,
    lines: state.lines,
    onAddCategory: (categoryId?: string) => {
      const category = categories.find((item) => item.id === categoryId);

      if (category) {
        update(addLine(state, toBudgetCategory(category)));
      }
    },
    onAddSuggestion: (category: BudgetCategory) =>
      update(addLine(state, category)),
    onAmountChange: (categoryId: string, amount: number) =>
      update(setLineAmount(state, categoryId, amount)),
    onClose: closeModal,
    onDailyToggle: (categoryId: string, inDaily: boolean) =>
      update(setLineDaily(state, categoryId, inDaily)),
    onLineMove: (index: number, direction: -1 | 1) =>
      update(moveLine(state, index, direction)),
    onLineRemove: (categoryId: string) => update(removeLine(state, categoryId)),
    onOtherChange: (cents: number) =>
      update({ ...state, otherAmount: cents > 0 ? cents : null }),
    onOtherDailyToggle: (inDaily: boolean) =>
      update({ ...state, otherInDaily: inDaily }),
    onRemoveCancel: () => setConfirmingRemove(false),
    onRemoveConfirm: () => remove.mutate(id),
    onRemoveRequest: () => setConfirmingRemove(true),
    onSave: () => {
      setAttempted(true);
      if (problem) {
        return;
      }
      save.mutate({
        id,
        lines: toSaveLines(state),
        otherAmount: state.otherAmount,
        otherInDaily: state.otherInDaily,
        today,
      });
    },
    otherAmount: state.otherAmount ?? 0,
    otherInDaily: state.otherInDaily,
    pastTrips: chips(suggestionsQuery.data?.pastTrips),
    total: formTotal(state),
    tripDays,
    tripName: trip?.name ?? "",
    usedInTrip: chips(suggestionsQuery.data?.usedInTrip),
  };
}
