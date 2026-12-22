import { useIsFocused } from "@react-navigation/native";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import { FinancingListEntity } from "@domain/entities/financial/FinancingEntity";
import useOwnerScopedQuery from "@presentation/hooks/useOwnerScopedQuery";
import { useLocaleTag } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import { financingDetailPath } from "../models/financingFormat";

type FinancingListVM = ReturnType<typeof useFinancingListViewModel>;
type FinancingTab = "active" | "paid";

export type { FinancingListVM, FinancingTab };
export default useFinancingListViewModel;

// Spec 167 FR 29: the financings of every readable owner, Ativos | Quitados, with the three tiles.
function useFinancingListViewModel() {
  const isFocused = useIsFocused();
  const languageTag = useLocaleTag();
  const { openModal } = useModalNavigation();
  const [tab, setTab] = useState<FinancingTab>("active");
  const today = todayCalendarDate();

  const query = useOwnerScopedQuery<FinancingListEntity>({
    cacheKey: financeKeys.financings.list(tab, today),
    fetch: async (owners) =>
      useCases.getFinancialFinancingsUseCase.execute({
        locale: languageTag,
        ownerIds: owners.map((owner) => owner.id),
        status: tab === "active" ? "ACTIVE" : "PAID_OFF",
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
  const accountNames = useMemo(
    () =>
      new Map(
        (accounts.data ?? []).map((account) => [account.id, account.name]),
      ),
    [accounts.data],
  );

  useEffect(() => {
    if (isFocused) {
      query.refetch();
    }
  }, [isFocused]);

  const items = query.data?.items ?? [];

  return {
    accountNames,
    errorMessage: query.error?.message,
    isEmpty: !!query.data && items.length === 0,
    isLoading: query.isFetching && !query.data,
    isRefreshing: query.isFetching && !!query.data,
    items,
    languageTag,
    onNew: () => openModal("financing_form"),
    onOpen: (id: string) => router.push(financingDetailPath(id) as never),
    onRefresh: async () => query.refetch(),
    onRetry: async () => query.refetch(),
    onTabChange: (value: string) => setTab(value as FinancingTab),
    tab,
    today,
    totals: query.data?.totals,
  };
}
