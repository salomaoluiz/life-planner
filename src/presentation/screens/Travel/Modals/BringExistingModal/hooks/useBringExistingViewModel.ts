import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  TripCandidateSource,
  TripGroupType,
  TripLinkCandidate,
  TripLinkCandidatesPage,
} from "@domain/entities/travel/TripExpenseEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { localToday } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

export type BringExistingVM = ReturnType<typeof useBringExistingViewModel>;

export interface CandidateRow {
  candidate: TripLinkCandidate;
  checked: boolean;
  currency: CurrencyCode;
  dateLabel: string;
  detailKey?: TranslationKeys;
  detailParams?: Record<string, number | string>;
  key: string;
  sourceName?: string;
}

export default useBringExistingViewModel;

const SEARCH_DEBOUNCE_MS = 300;

function dateLabel(date: string, languageTag: string): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Intl.DateTimeFormat(languageTag, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function keyOf(candidate: TripLinkCandidate): string {
  return `${candidate.groupType}:${candidate.groupId}`;
}

// Spec 144 section 8: "Bring existing": filters (search, period, source) next to the list of the groups that have no
// trip; an installment plan, a series or a split comes whole.
function useBringExistingViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [from, setFrom] = useState<string>();
  const [to, setTo] = useState<string>();
  const [source, setSource] = useState<TripCandidateSource>("ALL");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [extra, setExtra] = useState<TripLinkCandidatesPage[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);

  const trip = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const candidates = useQuery<TripLinkCandidatesPage>({
    cacheKey: travelKeys.candidates(id, q, from ?? "", to ?? "", source),
    fetch: async () =>
      useCases.getTripLinkCandidatesUseCase.execute({
        from,
        id,
        q: q || undefined,
        source,
        to,
      }),
    keepPreviousData: true,
  });
  const link = useMutation({
    cacheKey: [useCases.linkTripRowsUseCase.uniqueName],
    fetch: useCases.linkTripRowsUseCase.execute,
  });

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [search]);

  const first = candidates.data;

  useEffect(() => {
    setExtra([]);
  }, [first]);

  useEffect(() => {
    if (link.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [link.status]);

  const pages = useMemo(() => (first ? [first, ...extra] : []), [first, extra]);
  const rows = useMemo<CandidateRow[]>(
    () =>
      pages.flatMap((page) =>
        page.items.map((candidate): CandidateRow => {
          const detail: Pick<CandidateRow, "detailKey" | "detailParams"> = {};

          if (
            candidate.groupType === TripGroupType.INSTALLMENT_PLAN &&
            candidate.installmentCount
          ) {
            detail.detailKey = "travel.bring.installments";
            detail.detailParams = { count: candidate.installmentCount };
          } else if (candidate.groupType === TripGroupType.RECURRENCE) {
            detail.detailKey = "travel.bring.series";
          }

          return {
            candidate,
            checked: selected.has(keyOf(candidate)),
            currency: candidate.currency as CurrencyCode,
            dateLabel: dateLabel(candidate.date, languageTag),
            key: keyOf(candidate),
            sourceName: candidate.sourceName,
            ...detail,
          };
        }),
      ),
    [pages, selected, languageTag],
  );
  const last = pages[pages.length - 1];

  function reset() {
    setSelected(new Set());
  }

  async function onLoadMore() {
    if (!last?.nextCursor || loadingMore) {
      return;
    }
    setLoadingMore(true);
    try {
      const next = await useCases.getTripLinkCandidatesUseCase.execute({
        cursor: last.nextCursor,
        from,
        id,
        q: q || undefined,
        source,
        to,
      });

      setExtra((current) => [...current, next]);
    } finally {
      setLoadingMore(false);
    }
  }

  return {
    count: rows.length,
    errorKey:
      candidates.error && !first ? ("travel.bring.error" as const) : undefined,
    from,
    hasMore: !!last?.nextCursor,
    isEmpty: !!first && rows.length === 0,
    isFamilyTrip: trip.data?.owner.type === "FAMILY",
    isLoading: candidates.isFetching && !first,
    isLoadingMore: loadingMore,
    isSubmitting: link.status === "pending",
    onClose: closeModal,
    onFromChange: (date: Date | undefined) => {
      setFrom(date ? toIsoDay(date) : undefined);
      reset();
    },
    onLoadMore,
    onRetry: async () => candidates.refetch(),
    onSearchChange: (value: string) => {
      setSearch(value);
      reset();
    },
    onSourceChange: (value: TripCandidateSource) => {
      setSource(value);
      reset();
    },
    onSubmit: () => {
      const items = rows
        .filter((row) => row.checked)
        .map((row) => ({
          groupId: row.candidate.groupId,
          groupType: row.candidate.groupType,
        }));

      if (items.length > 0) {
        link.mutate({ id, items });
      }
    },
    onToChange: (date: Date | undefined) => {
      setTo(date ? toIsoDay(date) : undefined);
      reset();
    },
    onToggle: (key: string) =>
      setSelected((current) => {
        const next = new Set(current);

        if (next.has(key)) {
          next.delete(key);
        } else {
          next.add(key);
        }

        return next;
      }),
    rows,
    search,
    selectedCount: rows.filter((row) => row.checked).length,
    source,
    to,
    tripName: trip.data?.name ?? "",
  };
}
