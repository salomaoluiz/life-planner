import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { TripReport } from "@domain/entities/travel/TripReportEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import { categoryRows, reportBars } from "@screens/Travel/models/reportModel";
import { formatRange, localToday } from "@screens/Travel/models/tripDates";

export type TripReportVM = ReturnType<typeof useTripReportViewModel>;

export default useTripReportViewModel;

// Spec 148 section 8: the report of a trip, read only. The numbers come from ONE request; the trip is read beside it
// for the read-only flag and the owner of the budget.
function useTripReportViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [openCategory, setOpenCategory] = useState<null | string>(null);
  const [showAllLines, setShowAllLines] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const query = useQuery<TripReport>({
    cacheKey: travelKeys.report(id),
    fetch: async () => useCases.getTripReportUseCase.execute({ id, today }),
  });
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const report = query.data;
  const trip = tripQuery.data;
  const bars = useMemo(
    () => (report ? reportBars(report, today) : []),
    [report, today],
  );
  const categories = useMemo(
    () => (report ? categoryRows(report) : []),
    [report],
  );
  const categoryNames = useMemo(
    () =>
      new Map(
        (report?.lookups.categories ?? []).map((category) => [
          category.id,
          category.name,
        ]),
      ),
    [report],
  );
  const userNames = useMemo(
    () =>
      new Map(
        (report?.lookups.users ?? []).map((user) => [user.id, user.name]),
      ),
    [report],
  );

  function openExpenses(params: { date?: string; phase?: string }) {
    router.replace({
      params: { id, ...params },
      pathname: "/travel/trip/[id]",
    } as never);
  }

  return {
    bars,
    canCreateBudget: !!trip && !trip.readOnly,
    categories,
    categoryNames,
    dateLine:
      report?.trip.startDate && report.trip.endDate
        ? formatRange(report.trip, languageTag, today)
        : "",
    errorKey:
      query.error && !report ? ("travel.report.error" as const) : undefined,
    hasRows: !!report && report.categories.length > 0,
    isLoading: query.isFetching && !report,
    languageTag,
    onBack: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onCategoryToggle: (key: string) =>
      setOpenCategory((current) => (current === key ? null : key)),
    onCreateBudget: () => {
      if (trip) {
        openModal("travel_budget", { id: trip.id, ownerId: trip.owner.id });
      }
    },
    onDayPress: (key: string) => {
      const bar = bars.find((item) => item.key === key);

      if (!bar || bar.isFuture) {
        return;
      }

      openExpenses(bar.phase ? { phase: bar.phase } : { date: bar.date });
    },
    onPhasePress: (phase: "AFTER" | "BEFORE") => openExpenses({ phase }),
    onRetry: async () => query.refetch(),
    onToggleAllCategories: () => setShowAllCategories((current) => !current),
    onToggleAllLines: () => setShowAllLines((current) => !current),
    openCategory,
    report,
    showAllCategories,
    showAllLines,
    today,
    trip,
    userNames,
  };
}
