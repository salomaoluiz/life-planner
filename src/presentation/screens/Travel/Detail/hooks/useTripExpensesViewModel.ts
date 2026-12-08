import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  TripCategoryLookup,
  TripCurrencyTotal,
  TripExpense,
  TripExpensesPage,
  TripGroupType,
  TripUnlinkScope,
} from "@domain/entities/travel/TripExpenseEntities";
import { TripPhase } from "@domain/entities/travel/TripReportEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { localToday } from "@screens/Travel/models/tripDates";

export interface ExpenseDay {
  date: string;
  label: string;
  rows: ExpenseRow[];
}
export interface ExpenseRow {
  canOpen: boolean;
  canRemove: boolean;
  categoryColor?: string;
  categoryIcon?: string;
  currency: CurrencyCode;
  groupType: TripGroupType;
  id: string;
  installment?: { count: number; number: number };
  isIncome: boolean;
  isTransfer: boolean;
  item: TripExpense;
  occurrence?: { number: number };
  outsideTotal: boolean;
  payerName?: string;
  personal: boolean;
  planKey?: TranslationKeys;
  projected: boolean;
  sourceName?: string;
  subtitleParts: string[];
  title: string;
  valueCents: number;
}
export interface RemoveRequest {
  row: ExpenseRow;
  // A row of an installment plan or a series asks for the scope.
  scoped: "INSTALLMENT" | "SERIES" | undefined;
}

export type TripExpensesVM = ReturnType<typeof useTripExpensesViewModel>;

export default useTripExpensesViewModel;

function dayLabel(date: string, languageTag: string): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
    .format(new Date(year, month - 1, day))
    .toUpperCase();
}

function groupByDay(rows: ExpenseRow[], languageTag: string): ExpenseDay[] {
  const days: ExpenseDay[] = [];

  for (const row of rows) {
    const last = days[days.length - 1];

    if (last && last.date === row.item.date) {
      last.rows.push(row);
    } else {
      days.push({
        date: row.item.date,
        label: dayLabel(row.item.date, languageTag),
        rows: [row],
      });
    }
  }

  return days;
}

function toRow(
  item: TripExpense,
  categories: Map<string, TripCategoryLookup>,
  bookings: Map<string, string> = new Map(),
): ExpenseRow {
  const category = categories.get(item.categoryId);

  return {
    canOpen: item.canOpen && !item.projected,
    canRemove: item.canRemove && !item.projected,
    categoryColor: category?.color,
    categoryIcon: category?.icon,
    currency: item.currency as CurrencyCode,
    groupType: item.groupType,
    id: item.id,
    installment: item.installment,
    isIncome: item.kind === "INCOME",
    isTransfer: item.kind === "TRANSFER",
    item,
    occurrence: item.occurrence,
    outsideTotal: item.outsideTotal,
    payerName: item.payer?.name,
    personal: item.personal,
    projected: item.projected,
    sourceName: item.sourceName,
    // Spec 151: the booking the row pays is a chip of its subtitle.
    subtitleParts: [
      ...(category ? [category.name] : []),
      ...(item.bookingId && bookings.has(item.bookingId)
        ? [bookings.get(item.bookingId) as string]
        : []),
    ],
    title: item.description,
    valueCents: item.value,
  };
}

// Spec 144 section 8: the "Expenses" section of the trip: totals per currency, the rows by day (30 per page), "Bring
// existing", "Add expense" (the finance forms with the trip locked) and "Remove from trip".
function useTripExpensesViewModel(
  trip: Trip,
  canWrite: boolean,
  budgetLineId?: string,
  date?: string,
  phase?: TripPhase,
) {
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const { openModal } = useModalNavigation();
  const today = localToday();
  const [extra, setExtra] = useState<TripExpensesPage[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [removing, setRemoving] = useState<RemoveRequest>();
  const [scope, setScope] = useState<TripUnlinkScope>(TripUnlinkScope.ALL);

  const query = useQuery<TripExpensesPage>({
    cacheKey: travelKeys.expenses(trip.id, budgetLineId, date, phase),
    fetch: async () =>
      useCases.getTripExpensesUseCase.execute({
        budgetLineId,
        date,
        id: trip.id,
        phase,
        today,
      }),
  });
  const unlink = useMutation({
    cacheKey: [useCases.unlinkTripRowUseCase.uniqueName],
    fetch: useCases.unlinkTripRowUseCase.execute,
  });

  // Spec 145 rule 20: the rows still waiting for the real amount, read apart (they can be on any page of the list).
  const estimatedQuery = useQuery<TripExpensesPage>({
    cacheKey: travelKeys.estimated(trip.id),
    enabled: (query.data?.approx.estimatedCount ?? 0) > 0,
    fetch: async () =>
      useCases.getTripExpensesUseCase.execute({
        estimated: true,
        id: trip.id,
        today,
      }),
  });
  const [isEstimatedExpanded, setEstimatedExpanded] = useState(false);

  const first = query.data;

  // A refetch (a write moved the rows) starts the list again from its first page.
  useEffect(() => {
    setExtra([]);
  }, [first]);

  useEffect(() => {
    if (unlink.status === "success") {
      void invalidateTravel();
      setRemoving(undefined);
    }
  }, [unlink.status]);

  const pages = useMemo(() => (first ? [first, ...extra] : []), [first, extra]);
  const categories = useMemo(() => {
    const map = new Map<string, TripCategoryLookup>();

    pages.forEach((page) =>
      page.categories.forEach((category) => map.set(category.id, category)),
    );

    return map;
  }, [pages]);
  const bookingTitles = useMemo(() => {
    const map = new Map<string, string>();

    pages.forEach((page) =>
      page.bookings.forEach((booking) => map.set(booking.id, booking.title)),
    );

    return map;
  }, [pages]);
  const rows = useMemo(
    () =>
      pages.flatMap((page) =>
        page.items.map((item) => toRow(item, categories, bookingTitles)),
      ),
    [pages, categories, bookingTitles],
  );
  const last = pages[pages.length - 1];
  const totals: TripCurrencyTotal[] = first?.totals ?? [];
  const approx = first?.approx;
  const estimatedCategories = useMemo(() => {
    const map = new Map<string, TripCategoryLookup>();

    estimatedQuery.data?.categories.forEach((category) =>
      map.set(category.id, category),
    );

    return map;
  }, [estimatedQuery.data]);
  const estimatedRows = useMemo(
    () =>
      (estimatedQuery.data?.items ?? [])
        .filter((item) => item.estimated)
        .map((item) => toRow(item, estimatedCategories)),
    [estimatedQuery.data, estimatedCategories],
  );

  async function onLoadMore() {
    if (!last?.nextCursor || loadingMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const next = await useCases.getTripExpensesUseCase.execute({
        budgetLineId,
        cursor: last.nextCursor,
        date,
        id: trip.id,
        phase,
        today,
      });

      setExtra((current) => [...current, next]);
    } finally {
      setLoadingMore(false);
    }
  }

  function scopeOf(row: ExpenseRow): RemoveRequest["scoped"] {
    if (row.groupType === TripGroupType.INSTALLMENT_PLAN && row.installment) {
      return "INSTALLMENT";
    }
    if (row.groupType === TripGroupType.RECURRENCE && row.occurrence) {
      return "SERIES";
    }

    return undefined;
  }

  // Spec 145 rule 18: the confirm dialog gets what it shows through the URL (the row is already loaded here).
  function onConfirmAmount(row: ExpenseRow) {
    const original = row.item.original;

    if (!original) {
      return;
    }
    openModal("confirm_transaction_amount", {
      date: row.item.date,
      description: row.title,
      estimatedCents: String(row.valueCents),
      fxRate: original.fxRate,
      id: row.id,
      originalAmount: String(original.amount),
      originalCurrency: original.currency,
      sourceName: row.sourceName ?? "",
    });
  }

  // "Open in Finances": the row (or its group) in the finance form over this trip.
  function onOpenInFinance(row: ExpenseRow) {
    if (row.groupType === TripGroupType.SPLIT) {
      openModal("add_new_transaction", { splitId: row.item.groupId });
    } else if (row.groupType === TripGroupType.TRANSFER) {
      openModal("add_new_transaction", { transferId: row.item.groupId });
    } else {
      openModal("add_new_transaction", { id: row.id });
    }
  }

  return {
    approx,
    canWrite,
    count: first?.count ?? 0,
    days: groupByDay(rows, languageTag),
    errorKey:
      query.error && !first ? ("travel.expenses.error" as const) : undefined,
    estimatedRows,
    hasMore: !!last?.nextCursor,
    isEmpty: !!first && rows.length === 0,
    isEstimatedExpanded,
    isLoading: query.isFetching && !first,
    isLoadingMore: loadingMore,
    isRemoving: unlink.status === "pending",
    languageTag,
    onAdd: () =>
      openModal("add_new_transaction", {
        // Spec 145: the destination currency lets the form offer the local-currency block.
        ...(trip.currency ? { tripCurrency: trip.currency } : {}),
        tripId: trip.id,
        tripName: trip.name,
      }),
    onBring: () => openModal("travel_bring_existing", { id: trip.id }),
    onConfirmAmount,
    onLoadMore,
    onOpenInFinance,
    onRemoveCancel: () => setRemoving(undefined),
    onRemoveConfirm: () => {
      if (!removing) {
        return;
      }
      unlink.mutate({
        id: trip.id,
        rowId: removing.row.id,
        scope: removing.scoped ? scope : undefined,
      });
    },
    onRemoveRequest: (row: ExpenseRow) => {
      setScope(TripUnlinkScope.ALL);
      setRemoving({ row, scoped: scopeOf(row) });
    },
    onRetry: async () => query.refetch(),
    onScopeChange: (next: TripUnlinkScope) => setScope(next),
    onToggleEstimated: () => setEstimatedExpanded((value) => !value),
    removing,
    scope,
    // Spec 145 rule 21: "Total ≈ R$" is hidden when every row is BRL.
    showApprox: totals.some((total) => total.currency !== "BRL"),
    today,
    totals,
    tripCurrency: trip.currency,
  };
}
