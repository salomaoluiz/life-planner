import { router } from "expo-router";
import { useMemo } from "react";

import { investmentKeys } from "@application/queryKeys/investmentKeys";
import { useCases } from "@application/useCases";
import { todayCalendarDate } from "@data/models/financial/calendarDate";
import {
  InvestmentIncome,
  InvestmentIncomeLookupAsset,
  InvestmentsHomeSummary,
} from "@domain/entities/investment/InvestmentEntities";
import { useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag } from "@presentation/i18n";
import { useHomeOwnerFilter } from "@screens/Home/hooks/homeOwnerFilterStore";
import {
  normalizeSelection,
  resolveOwnerIds,
} from "@screens/Home/models/ownerFilter";
import { FROM_MONTH_INCOME } from "@screens/Investment/hooks/useLeaveModal";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

import MonthIncomeUIModel from "../models/MonthIncomeUIModel";

export type MonthIncomeModalVM = ReturnType<
  typeof useMonthIncomeModalViewModel
>;

interface MonthIncomes {
  assets: InvestmentIncomeLookupAsset[];
  items: InvestmentIncome[];
}

const PAGE_SIZE = 100;

export default useMonthIncomeModalViewModel;

// The last day (`YYYY-MM-DD`) of the month of a `YYYY-MM-DD` date.
function endOfMonth(day: string) {
  const [year, month] = day.split("-").map(Number);

  return `${day.slice(0, 7)}-${String(new Date(year, month, 0).getDate()).padStart(2, "0")}`;
}

// One owner at a time (the API narrows to one), every page of the month; an income of two owners never repeats.
async function fetchMonthIncomes(
  ownerIds: string[],
  from: string,
  to: string,
): Promise<MonthIncomes> {
  const items = new Map<string, InvestmentIncome>();
  const assets = new Map<string, InvestmentIncomeLookupAsset>();

  for (const ownerId of ownerIds) {
    let cursor: string | undefined;

    do {
      const page = await useCases.getInvestmentIncomesUseCase.execute({
        cursor,
        from,
        limit: PAGE_SIZE,
        ownerId,
        to,
      });

      page.items.forEach((item) => items.set(item.id, item));
      page.lookups.forEach((asset) => assets.set(asset.id, asset));
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
  }

  return { assets: [...assets.values()], items: [...items.values()] };
}

// Spec 134 FR 9-13: the month's incomes (the home owner filter) in Late / To receive / Received, with the card's numbers
// on top. The totals come from the home summary (same cache key as the card), which already converts USD at the rate.
function useMonthIncomeModalViewModel() {
  const { closeModal, replaceModal } = useModalNavigation();
  const localeTag = useLocaleTag();
  const [storedSelection] = useHomeOwnerFilter();
  const owners = useOwners();
  const ownerList = owners.data ?? [];
  const ownerIds = resolveOwnerIds(
    ownerList,
    normalizeSelection(ownerList, storedSelection),
  );
  const ownersKey = ownerIds.join(",");
  const ownersReady = !!owners.data;
  const today = todayCalendarDate(new Date());
  const from = `${today.slice(0, 7)}-01`;
  const to = endOfMonth(today);
  const incomes = useQuery<MonthIncomes>({
    cacheKey: [...investmentKeys.all(), "month-income", from, ownersKey],
    enabled: ownersReady,
    fetch: async () => fetchMonthIncomes(ownerIds, from, to),
  });
  const summary = useQuery<InvestmentsHomeSummary>({
    cacheKey: investmentKeys.homeSummary(ownersKey),
    enabled: ownersReady,
    fetch: async () =>
      useCases.getInvestmentsSummaryUseCase.execute({ ownerIds, today }),
  });
  const model = useMemo(
    () =>
      incomes.data
        ? new MonthIncomeUIModel(
            incomes.data.items,
            incomes.data.assets,
            today,
            localeTag,
          )
        : undefined,
    [incomes.data, today, localeTag],
  );
  const received = summary.data?.income.totalCents ?? 0;
  const planned = summary.data?.income.plannedCents ?? 0;
  const [year, month] = today.split("-").map(Number);

  return {
    isError: !!incomes.error && !incomes.data,
    isLoading: !incomes.data && !incomes.error,
    model,
    monthName: new Intl.DateTimeFormat(localeTag, { month: "long" }).format(
      new Date(year, month - 1, 1),
    ),
    onClose: closeModal,
    onConfirm: (id: string) =>
      replaceModal("investment_income_receive", {
        from: FROM_MONTH_INCOME,
        id,
      }),
    onOpenInvestments: () => {
      closeModal();
      router.push("/investments");
    },
    onRetry: () => {
      void incomes.refetch();
    },
    onRowPress: (assetId: string, id: string) =>
      replaceModal("investment_income", {
        assetId,
        from: FROM_MONTH_INCOME,
        id,
      }),
    totals: summary.data
      ? {
          plannedCents: planned,
          progress:
            received + planned > 0 ? received / (received + planned) : 0,
          receivedCents: received,
          totalCents: received + planned,
        }
      : undefined,
  };
}
