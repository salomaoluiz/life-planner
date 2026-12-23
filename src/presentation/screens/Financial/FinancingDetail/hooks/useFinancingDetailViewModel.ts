import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import {
  FinancingDetailResponseEntity,
  FinancingHistoryItemEntity,
  FinancingMode,
  FinancingSimulationEntity,
} from "@domain/entities/financial/FinancingEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import invalidateFinanceData from "@screens/Financial/hooks/invalidateFinanceData";
import useOriginUpcomingLine from "@screens/Financial/hooks/useOriginUpcomingLine";
import { getFinancialErrorMessageKey } from "@screens/Financial/utils/financialErrorMessage";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

const SCHEDULE_PREVIEW_ROWS = 8;
const SIMULATE_CHIPS = [500000, 1000000, 2000000];

type FinancingDetailVM = ReturnType<typeof useFinancingDetailViewModel>;

export { SCHEDULE_PREVIEW_ROWS, SIMULATE_CHIPS };
export type { FinancingDetailVM };
export default useFinancingDetailViewModel;

// Spec 167 FR 30: the financing, its schedule, the "Se eu amortizar" simulator and "Pagamentos feitos".
function useFinancingDetailViewModel() {
  const isFocused = useIsFocused();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const params = useLocalSearchParams<{ id: string }>();
  const id = String(params.id ?? "");
  const today = todayCalendarDate();
  const [showAll, setShowAll] = useState(false);
  const [simAmount, setSimAmount] = useState(SIMULATE_CHIPS[1]);
  const [simMode, setSimMode] = useState<FinancingMode>();
  const [extraPages, setExtraPages] = useState<FinancingHistoryItemEntity[]>(
    [],
  );
  const [cursor, setCursor] = useState<null | string>();
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const [isLoadingMore, setLoadingMore] = useState(false);

  const query = useOwnerScopedQuery<FinancingDetailResponseEntity>({
    cacheKey: financeKeys.financings.raw("detail", id, today),
    fetch: async () =>
      useCases.getFinancialFinancingUseCase.execute({
        id,
        locale: languageTag,
        today,
      }),
  });
  const detail = query.data;
  const financing = detail?.financing;
  const isDone =
    !!financing && (financing.status !== "ACTIVE" || !financing.next);
  const mode = simMode ?? financing?.mode ?? "REDUCE_INSTALLMENT";

  const simulation = useQuery<FinancingSimulationEntity>({
    cacheKey: financeKeys.financings.raw(
      "simulate",
      id,
      today,
      String(simAmount),
      mode,
    ),
    enabled: !!financing && !isDone,
    fetch: async () =>
      useCases.simulateFinancialFinancingUseCase.execute({
        amount: simAmount,
        id,
        locale: languageTag,
        mode,
        today,
      }),
  });
  const accounts = useOwnerScopedQuery({
    cacheKey: financeKeys.accounts.raw(),
    fetch: async (owners) =>
      useCases.getFinancialAccountsUseCase.execute(
        owners.map((owner) => owner.id),
      ),
  });
  const categories = useOwnerScopedQuery({
    cacheKey: financeKeys.categories.raw(),
    fetch: async (owners) =>
      useCases.getFinancialCategoriesUseCase.execute(
        owners.map((owner) => owner.id),
      ),
  });

  useEffect(() => {
    if (isFocused) {
      query.refetch();
      setExtraPages([]);
      setCursor(undefined);
    }
  }, [isFocused]);

  const deleteMutation = useMutation({
    cacheKey: [useCases.deleteFinancialFinancingUseCase.uniqueName],
    fetch: useCases.deleteFinancialFinancingUseCase.execute,
  });
  const updateMutation = useMutation({
    cacheKey: [useCases.updateFinancialFinancingUseCase.uniqueName],
    fetch: useCases.updateFinancialFinancingUseCase.execute,
  });
  const eventMutation = useMutation({
    cacheKey: [useCases.deleteFinancialFinancingEventUseCase.uniqueName],
    fetch: useCases.deleteFinancialFinancingEventUseCase.execute,
  });

  const unlinkMutation = useMutation({
    cacheKey: [useCases.unlinkFinancialFinancingTransactionUseCase.uniqueName],
    fetch: useCases.unlinkFinancialFinancingTransactionUseCase.execute,
  });

  useEffect(() => {
    if (unlinkMutation.status === "success") {
      void invalidateFinanceData();
      void query.refetch();
    }
  }, [unlinkMutation.status]);
  useEffect(() => {
    if (deleteMutation.status === "success") {
      void invalidateFinanceData();
      router.back();
    }
  }, [deleteMutation.status]);
  useEffect(() => {
    if (
      updateMutation.status === "success" ||
      eventMutation.status === "success"
    ) {
      void invalidateFinanceData();
      void query.refetch();
    }
  }, [updateMutation.status, eventMutation.status]);

  const nextCursor = cursor === undefined ? detail?.history.nextCursor : cursor;
  const history = useMemo(
    () => [...(detail?.history.items ?? []), ...extraPages],
    [detail, extraPages],
  );

  async function onLoadMore() {
    if (!nextCursor || isLoadingMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const page = await useCases.getFinancialFinancingHistoryUseCase.execute({
        cursor: nextCursor,
        id,
        locale: languageTag,
        today,
      });

      setExtraPages((current) => [...current, ...page.items]);
      setCursor(page.nextCursor);
    } finally {
      setLoadingMore(false);
    }
  }

  const accountName =
    accounts.data?.find((item) => item.id === financing?.accountId)?.name ?? "";
  const categoryName =
    categories.data?.find((item) => item.id === financing?.categoryId)?.name ??
    "";
  const schedule = detail?.schedule ?? [];
  // Spec 172 FR 14: "+N upcoming" under the tiles, opening the "Next 12 months" modal on this financing.
  const upcomingLine = useOriginUpcomingLine("FINANCING", id);

  return {
    accountName,
    categoryName,
    detail,
    errorMessageKey: getFinancialErrorMessageKey(
      deleteMutation.error ??
        updateMutation.error ??
        eventMutation.error ??
        unlinkMutation.error,
    ),
    financing,
    history,
    isDeleteOpen,
    isDone,
    isLoading: query.isFetching && !detail,
    isLoadingMore,
    isNotFound: !!query.error && !detail,
    isRefreshing: query.isFetching && !!detail,
    languageTag,
    mode,
    nextCursor,
    onAmortizeThis: () =>
      openModal("financing_actions", {
        amount: String(simAmount),
        id,
        mode,
        tab: "amortize",
      }),
    onArchive: () =>
      updateMutation.mutate({ archived: true, id, locale: languageTag, today }),
    onCloseDelete: () => setDeleteOpen(false),
    onConfirmDelete: () => {
      setDeleteOpen(false);
      deleteMutation.mutate({ id, locale: languageTag, today });
    },
    onDelete: () => setDeleteOpen(true),
    onEdit: () => openModal("financing_form", { id }),
    onLoadMore,
    onOpenAction: (tab: "adjust" | "amortize" | "term") =>
      openModal("financing_actions", { id, tab }),
    onRefresh: async () => query.refetch(),
    onRetry: async () => query.refetch(),
    onSimAmount: setSimAmount,
    onSimMode: (value: FinancingMode) => setSimMode(value),
    onToggleSchedule: () => setShowAll((current) => !current),
    onUnarchive: () =>
      updateMutation.mutate({
        archived: false,
        id,
        locale: languageTag,
        today,
      }),
    onUndo: (eventId: string) =>
      eventMutation.mutate({ eventId, id, locale: languageTag, today }),
    onUnlink: (transactionId: string) =>
      unlinkMutation.mutate({ locale: languageTag, today, transactionId }),
    schedule,
    scheduleRows: showAll ? schedule : schedule.slice(0, SCHEDULE_PREVIEW_ROWS),
    showAll,
    simAmount,
    simulation: simulation.data,
    today,
    upcomingLine,
  };
}
