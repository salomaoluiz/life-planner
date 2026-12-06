import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  TripCompare,
  TripCompareCandidate,
  TripCompareCandidatesPage,
} from "@domain/entities/travel/TripReportEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import {
  MAX_COMPARED,
  MIN_COMPARED,
  toggleSelection,
} from "@screens/Travel/models/compareModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type CompareVM = ReturnType<typeof useCompareViewModel>;

export default useCompareViewModel;

// Spec 148 FR 16: 2 to 4 trips, the 3 latest finished ones by default. The selection lives in the screen (the URL
// query `ids` on web), never in storage.
function useCompareViewModel() {
  const params = useLocalSearchParams<{ ids?: string }>();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [selected, setSelected] = useState<string[]>(
    params.ids
      ? params.ids.split(",").filter(Boolean).slice(0, MAX_COMPARED)
      : [],
  );
  const [chosen, setChosen] = useState(!!params.ids);
  const [extra, setExtra] = useState<TripCompareCandidatesPage[]>([]);
  const [hint, setHint] = useState<"max" | "min">();

  const candidatesQuery = useQuery<TripCompareCandidatesPage>({
    cacheKey: travelKeys.compareCandidates(),
    fetch: async () => useCases.getCompareCandidatesUseCase.execute({}),
  });
  const first = candidatesQuery.data;
  const defaultIds = first?.defaultIds;

  // The default selection arrives with the first page and never overrides a choice.
  useEffect(() => {
    if (!chosen && defaultIds) {
      setSelected(defaultIds);
    }
  }, [chosen, defaultIds]);

  const ready = selected.length >= MIN_COMPARED;
  const compareQuery = useQuery<TripCompare>({
    cacheKey: travelKeys.compare(selected),
    enabled: ready,
    fetch: async () =>
      useCases.getTripCompareUseCase.execute({ ids: selected, today }),
    keepPreviousData: true,
  });
  const candidates: TripCompareCandidate[] = useMemo(
    () => [...(first?.items ?? []), ...extra.flatMap((page) => page.items)],
    [first, extra],
  );
  const nextCursor =
    extra.length > 0 ? extra[extra.length - 1].nextCursor : first?.nextCursor;

  function onToggle(id: string) {
    const next = toggleSelection(selected, id);

    if (next === selected || next.length === selected.length) {
      setHint(selected.includes(id) ? "min" : "max");

      return;
    }

    setHint(undefined);
    setChosen(true);
    setSelected(next);
    router.setParams({ ids: next.join(",") });
  }

  async function onLoadMore() {
    if (!nextCursor) {
      return;
    }

    const page = await useCases.getCompareCandidatesUseCase.execute({
      cursor: nextCursor,
    });

    setExtra((current) => [...current, page]);
  }

  return {
    candidates,
    compare: ready ? compareQuery.data : undefined,
    errorKey:
      ready && compareQuery.error && !compareQuery.data
        ? ("travel.compare.error" as const)
        : undefined,
    hasMore: !!nextCursor,
    hint,
    isLoading:
      candidatesQuery.isFetching && !first
        ? true
        : ready && compareQuery.isFetching && !compareQuery.data,
    languageTag,
    onLoadMore,
    onRetry: async () => compareQuery.refetch(),
    onToggle,
    ready,
    selected,
    today,
  };
}
