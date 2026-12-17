import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { TripBudgetResult } from "@domain/entities/travel/TripBudgetEntities";
import {
  TripDay,
  TripDayAvailable,
} from "@domain/entities/travel/TripDayEntities";
import { Trip, TripStatus } from "@domain/entities/travel/TripEntities";
import { TripCategoryLookup } from "@domain/entities/travel/TripExpenseEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import {
  PaceBar,
  paceBars,
  percentOfDay,
  toneOfState,
} from "@screens/Travel/models/dayModel";
import { localToday } from "@screens/Travel/models/tripDates";

export interface DayExpenseRow {
  categoryColor?: string;
  categoryIcon?: string;
  currency: CurrencyCode;
  estimated: boolean;
  id: string;
  isIncome: boolean;
  original?: { amount: number; currency: string };
  payerName?: string;
  personal: boolean;
  subtitleParts: string[];
  title: string;
  valueCents: number;
}

export type TripDayVM = ReturnType<typeof useTripDayViewModel>;

export default useTripDayViewModel;

function toRow(
  item: TripDayAvailable["today"]["rows"][number],
  categories: Map<string, TripCategoryLookup>,
): DayExpenseRow {
  const category = categories.get(item.categoryId);

  return {
    categoryColor: category?.color,
    categoryIcon: category?.icon,
    currency: item.currency as CurrencyCode,
    estimated: item.estimated,
    id: item.id,
    isIncome: item.kind === "INCOME",
    original: item.original,
    payerName: item.payer?.name,
    personal: item.personal,
    subtitleParts: [category?.name, item.sourceName].filter(
      (part): part is string => !!part,
    ),
    title: item.description,
    valueCents: item.value,
  };
}

// Spec 147 section 8: the "Today" section at the top of a trip in progress. The numbers come from ONE read of the day
// (the API rules decide the allowance); the client only draws them.
function useTripDayViewModel(trip: Trip, canWrite: boolean) {
  const { getLocale } = useTranslationLocale();
  const { openModal } = useModalNavigation();
  const today = localToday();
  const inProgress = trip.status === TripStatus.IN_PROGRESS;
  const query = useQuery<TripDay>({
    cacheKey: travelKeys.day(trip.id),
    enabled: inProgress,
    fetch: async () =>
      useCases.getTripDayUseCase.execute({ id: trip.id, today }),
  });
  const result = query.data;
  const day = result?.available ? result : undefined;
  // "Create budget" or "Edit budget": the fallback needs to know whether a budget exists (same cache as the section).
  const budgetQuery = useQuery<TripBudgetResult>({
    cacheKey: travelKeys.budget(trip.id),
    enabled: day?.state === "NO_DAILY",
    fetch: async () =>
      useCases.getTripBudgetUseCase.execute({ id: trip.id, today }),
  });
  const categories = new Map(
    (day?.categories ?? []).map((category) => [category.id, category]),
  );
  const bars: PaceBar[] =
    day && trip.startDate && trip.endDate
      ? paceBars(day, trip.startDate, trip.endDate)
      : [];
  const readOnly = (day?.readOnly ?? false) || trip.readOnly;

  return {
    bars,
    canAdd: canWrite && !readOnly,
    canEditBudget: canWrite && !readOnly,
    currency: trip.currency,
    day,
    errorKey:
      query.error && !result ? ("travel.expenses.error" as const) : undefined,
    hasBudget: !!budgetQuery.data?.budget,
    isHidden: !inProgress || (!!result && !result.available),
    isLoading: inProgress && query.isFetching && !result,
    languageTag: getLocale().languageTag,
    onAdd: () =>
      openModal("add_new_transaction", {
        ...(trip.currency ? { tripCurrency: trip.currency } : {}),
        tripId: trip.id,
        tripName: trip.name,
      }),
    onCountCash: (accountId: string) =>
      openModal("travel_currency", {
        accountId,
        id: trip.id,
        mode: "count",
        ownerId: trip.owner.id,
      }),
    onEditBudget: () =>
      openModal("travel_budget", { id: trip.id, ownerId: trip.owner.id }),
    onRetry: async () => query.refetch(),
    outsideNames: (day?.outsideDaily.categoryIds ?? []).flatMap(
      (id) => categories.get(id)?.name ?? [],
    ),
    percent: day?.allowance ? percentOfDay(day.allowance.usedBp) : 0,
    rows: (day?.today.rows ?? []).map((row) => toRow(row, categories)),
    today,
    tone: day ? toneOfState(day.state) : ("accent" as const),
  };
}
