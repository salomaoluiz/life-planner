import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import { GoalDetailResponseEntity } from "@domain/entities/financial/GoalEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import { goalDetailPath } from "@screens/Financial/Goals/models/goalFormat";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import invalidateInbox from "@screens/Financial/hooks/invalidateInbox";
import useOriginUpcomingLine from "@screens/Financial/hooks/useOriginUpcomingLine";
import { openInboxRecordModal } from "@screens/Financial/Transactions/pending/openTransactionModal";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

type GoalDetailTab = "history" | "plan";
type GoalDetailVM = ReturnType<typeof useGoalDetailViewModel>;

export type { GoalDetailTab, GoalDetailVM };
export default useGoalDetailViewModel;

// Spec 168 FR 26: the goal, the month item (Lançar | Pular este mês with Desfazer), where the money is kept and the
// "Mês a mês" / "Plano até o prazo" panel.
function useGoalDetailViewModel() {
  const isFocused = useIsFocused();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const params = useLocalSearchParams<{ id: string }>();
  const id = String(params.id ?? "");
  const today = todayCalendarDate();
  const [tab, setTab] = useState<GoalDetailTab>("history");
  const [isDeleteOpen, setDeleteOpen] = useState(false);

  const query = useOwnerScopedQuery<GoalDetailResponseEntity>({
    cacheKey: financeKeys.goals.raw("detail", id, today),
    fetch: async () => useCases.getFinancialGoalUseCase.execute({ id }),
  });
  const detail = query.data;
  const goal = detail?.goal;
  const item = goal?.current?.item ?? null;
  const isOpenItem = !!item && item.status === "OPEN";

  // The open item as the inbox sends it (with the goal panel): what "Lançar" opens the record modal with.
  const inbox = useOwnerScopedQuery({
    cacheKey: financeKeys.inbox.list("goal", id, today),
    enabled: isOpenItem,
    fetch: async (owners) =>
      useCases.getFinancialInboxItemsUseCase.execute({
        ownerIds: owners.map((owner) => owner.id),
      }),
  });
  const accounts = useOwnerScopedQuery({
    cacheKey: financeKeys.accounts.raw(),
    fetch: async (owners) =>
      useCases.getFinancialAccountsUseCase.execute(
        owners.map((owner) => owner.id),
      ),
  });
  const owners = useOwners();

  useEffect(() => {
    if (isFocused) {
      query.refetch();
    }
  }, [isFocused]);

  const deleteMutation = useMutation({
    cacheKey: [useCases.deleteFinancialGoalUseCase.uniqueName],
    fetch: useCases.deleteFinancialGoalUseCase.execute,
  });
  const updateMutation = useMutation({
    cacheKey: [useCases.updateFinancialGoalUseCase.uniqueName],
    fetch: useCases.updateFinancialGoalUseCase.execute,
  });
  const skipMutation = useMutation({
    cacheKey: [useCases.discardFinancialInboxItemUseCase.uniqueName, "goal"],
    fetch: useCases.discardFinancialInboxItemUseCase.execute,
  });
  const undoMutation = useMutation({
    cacheKey: [useCases.restoreFinancialInboxItemUseCase.uniqueName, "goal"],
    fetch: useCases.restoreFinancialInboxItemUseCase.execute,
  });

  useEffect(() => {
    if (deleteMutation.status === "success") {
      void invalidateFinanceData();
      router.back();
    }
  }, [deleteMutation.status]);
  useEffect(() => {
    if (updateMutation.status === "success") {
      void invalidateFinanceData();
      void query.refetch();
    }
  }, [updateMutation.status]);
  useEffect(() => {
    if (
      skipMutation.status === "success" ||
      undoMutation.status === "success"
    ) {
      void invalidateInbox();
      void query.refetch();
    }
  }, [skipMutation.status, undoMutation.status]);

  const inboxItem = useMemo<InboxItemDTO | undefined>(
    () => inbox.data?.items.find((candidate) => candidate.id === item?.id),
    [inbox.data, item?.id],
  );
  const accountNames = useMemo(
    () =>
      new Map(
        (accounts.data ?? []).map((account) => [account.id, account.name]),
      ),
    [accounts.data],
  );
  const owner = owners.data?.find(
    (candidate) => candidate.id === goal?.ownerId,
  );

  // Spec 172 FR 14: "+N upcoming" under the month item, opening the "Next 12 months" modal on this goal.
  const upcomingLine = useOriginUpcomingLine("GOAL", id);

  return {
    accountNames,
    canLaunch: !!inboxItem,
    detail,
    errorMessageKey: getFinancialErrorMessageKey(
      deleteMutation.error ??
        updateMutation.error ??
        skipMutation.error ??
        undoMutation.error,
    ),
    goal,
    isDeleteOpen,
    isLoading: query.isFetching && !detail,
    isNotFound: !!query.error && !detail,
    isPersonal: !owner || owner.type === OwnerType.USER,
    isRefreshing: query.isFetching && !!detail,
    languageTag,
    onArchive: () => updateMutation.mutate({ archived: true, id }),
    onCloseDelete: () => setDeleteOpen(false),
    onConfirmDelete: () => {
      setDeleteOpen(false);
      deleteMutation.mutate({ id });
    },
    onDelete: () => setDeleteOpen(true),
    onEdit: () => openModal("goal_form", { id }),
    // "Definir limite" of an overlap opens the form on the sources.
    onFocusSources: () => openModal("goal_form", { focus: "sources", id }),
    onLaunch: () => {
      if (inboxItem) {
        openInboxRecordModal(inboxItem, goalDetailPath(id));
      }
    },
    onReactivate: () => updateMutation.mutate({ archived: false, id }),
    onRefresh: async () => query.refetch(),
    onRetry: async () => query.refetch(),
    onSkip: () => item && skipMutation.mutate({ id: item.id }),
    onTab: (value: string) => setTab(value as GoalDetailTab),
    onUndo: () => item && undoMutation.mutate({ id: item.id }),
    ownerName: owner?.name ?? "",
    tab,
    today,
    upcomingLine,
  };
}
