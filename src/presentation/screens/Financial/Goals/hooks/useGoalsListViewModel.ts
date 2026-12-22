import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import { GoalListEntity } from "@domain/entities/financial/GoalEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import { goalDetailPath } from "../models/goalFormat";

type GoalsListVM = ReturnType<typeof useGoalsListViewModel>;
type GoalsTab = "active" | "archived";

export type { GoalsListVM, GoalsTab };
export default useGoalsListViewModel;

// Spec 168 FR 25: the goals of every readable owner, Ativos | Arquivados, the tiles, the cards and the trip goals.
function useGoalsListViewModel() {
  const isFocused = useIsFocused();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const [tab, setTab] = useState<GoalsTab>("active");
  const today = todayCalendarDate();

  const query = useOwnerScopedQuery<GoalListEntity>({
    cacheKey: financeKeys.goals.list(tab, today),
    fetch: async (owners) =>
      useCases.getFinancialGoalsUseCase.execute({
        ownerIds: owners.map((owner) => owner.id),
        status: tab === "active" ? "ACTIVE" : "ARCHIVED",
      }),
  });
  const updateMutation = useMutation({
    cacheKey: [useCases.updateFinancialGoalUseCase.uniqueName],
    fetch: useCases.updateFinancialGoalUseCase.execute,
  });

  useEffect(() => {
    if (isFocused) {
      query.refetch();
    }
  }, [isFocused]);
  useEffect(() => {
    if (updateMutation.status === "success") {
      void invalidateFinanceData();
      void query.refetch();
    }
  }, [updateMutation.status]);

  const items = useMemo(() => query.data?.items ?? [], [query.data]);
  const tripGoals = useMemo(() => query.data?.tripGoals ?? [], [query.data]);

  return {
    errorMessage: query.error?.message,
    errorMessageKey: getFinancialErrorMessageKey(updateMutation.error),
    isEmpty: !!query.data && items.length === 0 && tripGoals.length === 0,
    isLoading: query.isFetching && !query.data,
    isRefreshing: query.isFetching && !!query.data,
    items,
    languageTag,
    onArchive: (id: string) => updateMutation.mutate({ archived: true, id }),
    onChangeDeadline: (id: string) =>
      openModal("goal_form", { focus: "deadline", id }),
    onNew: () => openModal("goal_form"),
    onOpen: (id: string) => router.push(goalDetailPath(id) as never),
    onOpenTrip: (tripId: string) =>
      router.push(`/travel/trip/${tripId}` as never),
    onReactivate: (id: string) =>
      updateMutation.mutate({ archived: false, id }),
    onRefresh: async () => query.refetch(),
    onRetry: async () => query.refetch(),
    onTabChange: (value: string) => setTab(value as GoalsTab),
    tab,
    today,
    totals: query.data?.totals,
    tripGoals,
  };
}
